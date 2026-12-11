import {
  CATEGORY_COLORS,
  CurrencyCode,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  TransactionRecord,
} from '../types/finance';
import {
  formatCurrency,
  getCurrentMonthISO,
  getLastNMonths,
  getMonthLabel,
  getPreviousMonthISO,
  getShortMonthLabel,
  getTodayISO,
} from './formatters';

export interface DashboardMetrics {
  totalIncomeAllTime: number;
  totalExpensesAllTime: number;
  availableBalance: number;
  monthIncome: number;
  monthExpenses: number;
  monthNetSavings: number;
  budgetLimit: number;
  budgetSpent: number;
  budgetRemaining: number;
  budgetPercentUsed: number;
  budgetStatus: 'healthy' | 'warning' | 'exceeded';
}

export interface CategoryBreakdownItem {
  category: ExpenseCategory;
  amount: number;
  percentage: number;
  count: number;
  color: string;
}

export interface DailySpendPoint {
  date: string;
  label: string;
  amount: number;
}

export interface MonthlySeriesPoint {
  monthISO: string;
  label: string;
  income: number;
  expense: number;
  savings: number;
}

export interface UnusualIncrease {
  category: string;
  currentAmount: number;
  previousAmount: number;
  percentChange: number;
  deltaAmount: number;
}

export interface SavingTip {
  title: string;
  detail: string;
  category: string;
  estimatedMonthlySaving: number;
}

export interface SmartInsightsData {
  hasEnoughData: boolean;
  highestCategory: CategoryBreakdownItem | null;
  unusualIncreases: UnusualIncrease[];
  savingTips: SavingTip[];
  budgetReminder: {
    headline: string;
    detail: string;
    severity: 'healthy' | 'warning' | 'exceeded';
    dailySafeSpend: number | null;
    daysRemaining: number;
  };
}

export function calculateDashboardMetrics(
  transactions: TransactionRecord[],
  activeMonth: string,
  monthlyBudget: number,
  alertThreshold: number = 80
): DashboardMetrics {
  let totalIncomeAllTime = 0;
  let totalExpensesAllTime = 0;
  let monthIncome = 0;
  let monthExpenses = 0;

  for (const tx of transactions) {
    if (tx.type === 'income') {
      totalIncomeAllTime += tx.amount;
      if (tx.date.startsWith(activeMonth)) {
        monthIncome += tx.amount;
      }
    } else {
      totalExpensesAllTime += tx.amount;
      if (tx.date.startsWith(activeMonth)) {
        monthExpenses += tx.amount;
      }
    }
  }

  const availableBalance = totalIncomeAllTime - totalExpensesAllTime;
  const monthNetSavings = monthIncome - monthExpenses;
  const budgetLimit = Math.max(0, monthlyBudget);
  const budgetSpent = monthExpenses;
  const budgetRemaining = budgetLimit - budgetSpent;
  const budgetPercentUsed = budgetLimit > 0 ? (budgetSpent / budgetLimit) * 100 : 0;

  let budgetStatus: 'healthy' | 'warning' | 'exceeded' = 'healthy';
  if (budgetLimit > 0) {
    if (budgetPercentUsed >= 100) {
      budgetStatus = 'exceeded';
    } else if (budgetPercentUsed >= alertThreshold) {
      budgetStatus = 'warning';
    }
  }

  return {
    totalIncomeAllTime,
    totalExpensesAllTime,
    availableBalance,
    monthIncome,
    monthExpenses,
    monthNetSavings,
    budgetLimit,
    budgetSpent,
    budgetRemaining,
    budgetPercentUsed,
    budgetStatus,
  };
}

export function calculateCategoryBreakdown(
  transactions: TransactionRecord[],
  monthFilter?: string
): CategoryBreakdownItem[] {
  const totals = new Map<ExpenseCategory, { amount: number; count: number }>();
  for (const cat of EXPENSE_CATEGORIES) {
    totals.set(cat, { amount: 0, count: 0 });
  }

  let totalSpent = 0;
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    if (monthFilter && !tx.date.startsWith(monthFilter)) continue;

    const cat = (EXPENSE_CATEGORIES.includes(tx.category as ExpenseCategory)
      ? tx.category
      : 'Other') as ExpenseCategory;
    const entry = totals.get(cat)!;
    entry.amount += tx.amount;
    entry.count += 1;
    totalSpent += tx.amount;
  }

  return EXPENSE_CATEGORIES.map((category) => {
    const entry = totals.get(category)!;
    return {
      category,
      amount: entry.amount,
      count: entry.count,
      percentage: totalSpent > 0 ? (entry.amount / totalSpent) * 100 : 0,
      color: CATEGORY_COLORS[category],
    };
  })
    .filter((item) => item.amount > 0)
    .sort((a, b) => b.amount - a.amount);
}

export function calculateWeeklySummary(transactions: TransactionRecord[]): {
  points: DailySpendPoint[];
  total: number;
  dailyAverage: number;
  highestDay: DailySpendPoint | null;
} {
  const todayStr = getTodayISO();
  const [y, m, d] = todayStr.split('-').map(Number);
  const points: DailySpendPoint[] = [];

  for (let offset = 6; offset >= 0; offset--) {
    const dateObj = new Date(y, m - 1, d - offset);
    const iso = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(
      dateObj.getDate()
    ).padStart(2, '0')}`;
    const label = dateObj.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric' });
    points.push({ date: iso, label, amount: 0 });
  }

  const byDate = new Map(points.map((p) => [p.date, p]));
  for (const tx of transactions) {
    if (tx.type !== 'expense') continue;
    const target = byDate.get(tx.date);
    if (target) {
      target.amount += tx.amount;
    }
  }

  const total = points.reduce((sum, p) => sum + p.amount, 0);
  const dailyAverage = total / 7;
  const nonZero = points.filter((p) => p.amount > 0);
  const highestDay =
    nonZero.length > 0
      ? nonZero.reduce((max, curr) => (curr.amount > max.amount ? curr : max), nonZero[0])
      : null;

  return { points, total, dailyAverage, highestDay };
}

export function calculateMonthlySeries(
  transactions: TransactionRecord[],
  monthsCount: number = 6,
  anchorMonth: string = getCurrentMonthISO()
): MonthlySeriesPoint[] {
  const months = getLastNMonths(monthsCount, anchorMonth);
  const map = new Map<string, MonthlySeriesPoint>();

  for (const monthISO of months) {
    map.set(monthISO, {
      monthISO,
      label: getShortMonthLabel(monthISO),
      income: 0,
      expense: 0,
      savings: 0,
    });
  }

  for (const tx of transactions) {
    const monthKey = tx.date.slice(0, 7);
    const point = map.get(monthKey);
    if (!point) continue;
    if (tx.type === 'income') {
      point.income += tx.amount;
    } else {
      point.expense += tx.amount;
    }
    point.savings = point.income - point.expense;
  }

  return months.map((m) => map.get(m)!);
}

const CATEGORY_TIPS: Record<ExpenseCategory, { title: string; advice: string }> = {
  Food: {
    title: 'Trim impulse dining and delivery fees',
    advice:
      'Batch-cook weekday meals and reserve food delivery apps for planned weekends to cut 15% of food spend.',
  },
  Travel: {
    title: 'Optimize daily commute and booking timing',
    advice:
      'Use monthly transit passes or pooled rides for recurring trips and book intercity travel at least 10 days ahead.',
  },
  Shopping: {
    title: 'Apply a 48-hour pause on non-essential buys',
    advice:
      'Wait two days before checking out online carts; most impulse items drop off once the urgency fades.',
  },
  Education: {
    title: 'Audit recurring learning subscriptions',
    advice:
      'Complete one active course or book before subscribing to a new platform to avoid overlapping monthly charges.',
  },
  Bills: {
    title: 'Review fixed utility and data plans',
    advice:
      'Check mobile, broadband, and electricity usage tiers—downgrading unused OTT or data add-ons saves steadily every month.',
  },
  Entertainment: {
    title: 'Rotate streaming services monthly',
    advice:
      'Keep only one or two active streaming subscriptions per month and pause the rest until a new release arrives.',
  },
  Health: {
    title: 'Use preventive checkups and generic alternatives',
    advice:
      'Compare pharmacy generics and annual preventive health packages to lower recurring out-of-pocket medical bills.',
  },
  Other: {
    title: 'Tag miscellaneous expenses more specifically',
    advice:
      'Split vague miscellaneous purchases into clear categories so small recurring leaks become easier to spot.',
  },
};

export function generateSmartInsights(
  transactions: TransactionRecord[],
  activeMonth: string,
  monthlyBudget: number,
  alertThreshold: number,
  currency: CurrencyCode
): SmartInsightsData {
  const monthExpenses = transactions.filter(
    (t) => t.type === 'expense' && t.date.startsWith(activeMonth)
  );
  const breakdown = calculateCategoryBreakdown(transactions, activeMonth);
  const highestCategory = breakdown.length > 0 ? breakdown[0] : null;

  const prevMonth = getPreviousMonthISO(activeMonth);
  const prevBreakdown = calculateCategoryBreakdown(transactions, prevMonth);
  const prevMap = new Map(prevBreakdown.map((item) => [item.category, item.amount]));

  const unusualIncreases: UnusualIncrease[] = [];
  for (const item of breakdown) {
    const prevAmount = prevMap.get(item.category) ?? 0;
    if (prevAmount > 0 && item.amount > prevAmount * 1.25) {
      const deltaAmount = item.amount - prevAmount;
      const percentChange = ((item.amount - prevAmount) / prevAmount) * 100;
      unusualIncreases.push({
        category: item.category,
        currentAmount: item.amount,
        previousAmount: prevAmount,
        percentChange,
        deltaAmount,
      });
    }
  }

  // Also check overall monthly jump if previous month had expenses
  const currentTotal = monthExpenses.reduce((s, t) => s + t.amount, 0);
  const prevTotal = prevBreakdown.reduce((s, i) => s + i.amount, 0);
  if (prevTotal > 0 && currentTotal > prevTotal * 1.25 && unusualIncreases.length === 0) {
    unusualIncreases.push({
      category: 'Overall Monthly Spending',
      currentAmount: currentTotal,
      previousAmount: prevTotal,
      percentChange: ((currentTotal - prevTotal) / prevTotal) * 100,
      deltaAmount: currentTotal - prevTotal,
    });
  }

  unusualIncreases.sort((a, b) => b.percentChange - a.percentChange);

  const savingTips: SavingTip[] = breakdown.slice(0, 3).map((item) => {
    const template = CATEGORY_TIPS[item.category];
    return {
      title: template.title,
      detail: template.advice,
      category: item.category,
      estimatedMonthlySaving: Math.round(item.amount * 0.15),
    };
  });

  // Budget reminder math
  const [yr, mo] = activeMonth.split('-').map(Number);
  const daysInMonth = new Date(yr, mo, 0).getDate();
  const currentMonth = getCurrentMonthISO();
  const todayDay = Number(getTodayISO().slice(8, 10));
  const daysRemaining =
    activeMonth === currentMonth ? Math.max(1, daysInMonth - todayDay + 1) : daysInMonth;

  const remaining = monthlyBudget - currentTotal;
  const pct = monthlyBudget > 0 ? (currentTotal / monthlyBudget) * 100 : 0;

  let severity: 'healthy' | 'warning' | 'exceeded' = 'healthy';
  let headline = 'Spending is comfortably within budget';
  let detail = '';
  let dailySafeSpend: number | null = null;

  if (monthlyBudget <= 0) {
    headline = 'Set a monthly budget limit';
    detail =
      'Define a monthly spending cap in Monthly Budget or Settings to unlock daily safe-spend guidance.';
  } else if (pct >= 100) {
    severity = 'exceeded';
    headline = `Budget exceeded by ${formatCurrency(Math.abs(remaining), currency)}`;
    detail = `Your ${getMonthLabel(activeMonth)} expenses (${formatCurrency(
      currentTotal,
      currency
    )}) have crossed your ${formatCurrency(
      monthlyBudget,
      currency
    )} limit. Pause discretionary purchases for the remaining ${daysRemaining} day${
      daysRemaining === 1 ? '' : 's'
    }.`;
    dailySafeSpend = 0;
  } else if (pct >= alertThreshold) {
    severity = 'warning';
    dailySafeSpend = Math.max(0, remaining / daysRemaining);
    headline = `${pct.toFixed(0)}% of your monthly budget used`;
    detail = `You have ${formatCurrency(
      remaining,
      currency
    )} left for ${daysRemaining} remaining day${
      daysRemaining === 1 ? '' : 's'
    } — keep daily spending under ${formatCurrency(dailySafeSpend, currency)}.`;
  } else {
    severity = 'healthy';
    dailySafeSpend = Math.max(0, remaining / daysRemaining);
    headline = `On track — ${formatCurrency(remaining, currency)} remaining`;
    detail = `You have used ${pct.toFixed(
      0
    )}% of your ${getMonthLabel(activeMonth)} budget. Safe daily allowance is ${formatCurrency(
      dailySafeSpend,
      currency
    )} over the next ${daysRemaining} day${daysRemaining === 1 ? '' : 's'}.`;
  }

  return {
    hasEnoughData: monthExpenses.length > 0,
    highestCategory,
    unusualIncreases,
    savingTips,
    budgetReminder: {
      headline,
      detail,
      severity,
      dailySafeSpend,
      daysRemaining,
    },
  };
}
