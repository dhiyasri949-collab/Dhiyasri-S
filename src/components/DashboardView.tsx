import React from 'react';
import {
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Database,
  Lightbulb,
  Plus,
  ShieldAlert,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  calculateCategoryBreakdown,
  calculateDashboardMetrics,
  generateSmartInsights,
} from '../lib/analytics';
import { formatCurrency, formatShortDate, getMonthLabel } from '../lib/formatters';
import { CurrencyCode, NavigationTab, TransactionRecord } from '../types/finance';
import { CategoryIcon } from './CategoryIcon';
import { CategoryDonutChart } from './Charts';

interface DashboardViewProps {
  currency: CurrencyCode;
  activeMonth: string;
  monthlyBudget: number;
  alertThreshold: number;
  transactions: TransactionRecord[];
  loadingData: boolean;
  onNavigate: (tab: NavigationTab) => void;
  onQuickAddExpense: () => void;
  onQuickAddIncome: () => void;
  onLoadSampleData: () => Promise<void>;
  onEditTransaction: (tx: TransactionRecord) => void;
}

export function DashboardView({
  currency,
  activeMonth,
  monthlyBudget,
  alertThreshold,
  transactions,
  loadingData,
  onNavigate,
  onQuickAddExpense,
  onQuickAddIncome,
  onLoadSampleData,
  onEditTransaction,
}: DashboardViewProps) {
  const metrics = calculateDashboardMetrics(
    transactions,
    activeMonth,
    monthlyBudget,
    alertThreshold
  );
  const categoryBreakdown = calculateCategoryBreakdown(transactions, activeMonth);
  const insights = generateSmartInsights(
    transactions,
    activeMonth,
    monthlyBudget,
    alertThreshold,
    currency
  );
  const recentTransactions = transactions.slice(0, 6);
  const budgetPctClamped = Math.min(100, Math.max(0, metrics.budgetPercentUsed));

  if (loadingData) {
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((n) => (
            <div
              key={n}
              className="h-32 bg-white border border-slate-200 rounded-xl p-5 animate-pulse"
            >
              <div className="h-3 w-24 bg-slate-200 rounded mb-4" />
              <div className="h-7 w-32 bg-slate-200 rounded" />
            </div>
          ))}
        </div>
        <div className="h-72 bg-white border border-slate-200 rounded-xl animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Budget Warning Alert if applicable */}
      {metrics.budgetLimit > 0 && metrics.budgetStatus === 'exceeded' && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-950"
        >
          <div className="flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">
                Monthly Budget Exceeded ({metrics.budgetPercentUsed.toFixed(0)}% used)
              </p>
              <p className="text-xs text-red-800 mt-0.5">
                {getMonthLabel(activeMonth)} expenses reached{' '}
                {formatCurrency(metrics.budgetSpent, currency)} against your{' '}
                {formatCurrency(metrics.budgetLimit, currency)} limit.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('budget')}
            className="px-3.5 py-2 text-xs font-semibold text-red-800 bg-white border border-red-200 rounded-lg hover:bg-red-100/50 transition-colors shrink-0 self-start sm:self-center"
          >
            Review Budget
          </button>
        </div>
      )}

      {metrics.budgetLimit > 0 && metrics.budgetStatus === 'warning' && (
        <div
          role="alert"
          className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950"
        >
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">
                Budget Warning ({metrics.budgetPercentUsed.toFixed(0)}% used)
              </p>
              <p className="text-xs text-amber-900 mt-0.5">
                Only {formatCurrency(metrics.budgetRemaining, currency)} remaining in your{' '}
                {getMonthLabel(activeMonth)} budget.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('budget')}
            className="px-3.5 py-2 text-xs font-semibold text-amber-900 bg-white border border-amber-200 rounded-lg hover:bg-amber-100/50 transition-colors shrink-0 self-start sm:self-center"
          >
            Adjust Limit
          </button>
        </div>
      )}

      {/* 4-Column KPI Summary Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Available Balance */}
        <div className="bg-[#0b172a] text-white border border-[#0b172a] rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-sky-200">Available Balance</span>
            <Wallet className="w-4 h-4 text-sky-400" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold tabular-nums tracking-tight">
              {formatCurrency(metrics.availableBalance, currency)}
            </p>
            <p className="text-xs text-slate-300 mt-1 tabular-nums">
              Income minus expenses overall
            </p>
          </div>
        </div>

        {/* Total Income */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Income</span>
            <ArrowDownRight className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
              {formatCurrency(metrics.totalIncomeAllTime, currency)}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              This month: {formatCurrency(metrics.monthIncome, currency)}
            </p>
          </div>
        </div>

        {/* Total Expenses */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Total Expenses</span>
            <ArrowUpRight className="w-4 h-4 text-[#0f294a]" />
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-slate-900 tabular-nums tracking-tight">
              {formatCurrency(metrics.totalExpensesAllTime, currency)}
            </p>
            <p className="text-xs text-slate-500 mt-1 tabular-nums">
              This month: {formatCurrency(metrics.monthExpenses, currency)}
            </p>
          </div>
        </div>

        {/* Monthly Budget */}
        <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500">Monthly Budget</span>
            <button
              type="button"
              onClick={() => onNavigate('budget')}
              className="text-xs font-medium text-sky-700 hover:text-sky-900"
            >
              Edit
            </button>
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex items-baseline justify-between gap-2">
              <p className="text-xl font-bold text-slate-900 tabular-nums">
                {formatCurrency(metrics.budgetLimit, currency)}
              </p>
              <span
                className={`text-xs font-semibold tabular-nums ${
                  metrics.budgetStatus === 'exceeded'
                    ? 'text-red-600'
                    : metrics.budgetStatus === 'warning'
                      ? 'text-amber-600'
                      : 'text-sky-700'
                }`}
              >
                {metrics.budgetPercentUsed.toFixed(0)}% used
              </span>
            </div>
            <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  metrics.budgetStatus === 'exceeded'
                    ? 'bg-red-600'
                    : metrics.budgetStatus === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-sky-600'
                }`}
                style={{ width: `${budgetPctClamped}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 tabular-nums">
              {metrics.budgetRemaining >= 0
                ? `${formatCurrency(metrics.budgetRemaining, currency)} left`
                : `Exceeded by ${formatCurrency(Math.abs(metrics.budgetRemaining), currency)}`}
            </p>
          </div>
        </div>
      </section>

      {/* Empty State Prompt if user has 0 transactions */}
      {transactions.length === 0 ? (
        <section className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-sky-50 text-[#0f294a] flex items-center justify-center mx-auto mb-4">
            <TrendingUp className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">
            Start tracking your income and expenses
          </h2>
          <p className="text-sm text-slate-500 max-w-lg mx-auto mt-1.5 mb-6">
            Record your first expense or income entry, or load sample Indian Rupee transactions to preview charts, budget tracking, and smart spending insights.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={onQuickAddExpense}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] rounded-lg transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add First Expense
            </button>
            <button
              type="button"
              onClick={onQuickAddIncome}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 hover:bg-slate-50 rounded-lg transition-colors"
            >
              Record Income
            </button>
            <button
              type="button"
              onClick={onLoadSampleData}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-sky-800 bg-sky-50 border border-sky-200 hover:bg-sky-100 rounded-lg transition-colors"
            >
              <Database className="w-4 h-4" />
              Load Sample Data
            </button>
          </div>
        </section>
      ) : (
        <>
          {/* Category Chart & Smart Insights Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-5">
                <div>
                  <h2 className="text-base font-semibold text-slate-900">
                    Expense Categories ({getMonthLabel(activeMonth)})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Calculated automatically from your saved expenses
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="text-xs font-medium text-sky-700 hover:text-sky-900"
                >
                  Full Reports
                </button>
              </div>
              <CategoryDonutChart items={categoryBreakdown} currency={currency} />
            </section>

            <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 text-sky-600" />
                    <h2 className="text-base font-semibold text-slate-900">
                      Smart Expense Assistant
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => onNavigate('assistant')}
                    className="text-xs font-medium text-sky-700 hover:text-sky-900"
                  >
                    See All Insights
                  </button>
                </div>

                <div className="divide-y divide-slate-100">
                  <div className="pb-3.5">
                    <span className="text-xs text-slate-500 block">Budget Pacing</span>
                    <p className="text-sm font-semibold text-slate-900 mt-0.5">
                      {insights.budgetReminder.headline}
                    </p>
                    <p className="text-xs text-slate-600 mt-1">
                      {insights.budgetReminder.detail}
                    </p>
                  </div>

                  {insights.highestCategory && (
                    <div className="py-3.5">
                      <span className="text-xs text-slate-500 block">Top Spending Category</span>
                      <div className="flex items-center justify-between mt-1">
                        <span className="text-sm font-semibold text-slate-900">
                          {insights.highestCategory.category}
                        </span>
                        <span className="text-sm font-bold text-[#0f294a] tabular-nums">
                          {formatCurrency(insights.highestCategory.amount, currency)} (
                          {insights.highestCategory.percentage.toFixed(0)}%)
                        </span>
                      </div>
                    </div>
                  )}

                  {insights.savingTips[0] && (
                    <div className="pt-3.5">
                      <span className="text-xs text-sky-700 font-medium block">
                        Suggested Saving Action
                      </span>
                      <p className="text-sm font-semibold text-slate-900 mt-0.5">
                        {insights.savingTips[0].title}
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        {insights.savingTips[0].detail}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </section>
          </div>

          {/* Recent Transactions */}
          <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Recent Transactions</h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Latest income and expenses across your ledger
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigate('history')}
                className="text-xs font-medium text-sky-700 hover:text-sky-900"
              >
                View All History
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {recentTransactions.map((tx) => (
                <div
                  key={tx.id}
                  onClick={() => onEditTransaction(tx)}
                  className="px-6 py-3.5 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 ${
                        tx.type === 'income'
                          ? 'bg-sky-50 text-sky-700'
                          : 'bg-slate-100 text-[#0f294a]'
                      }`}
                    >
                      <CategoryIcon category={tx.category} type={tx.type} className="w-4 h-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {tx.source || tx.description || tx.category}
                      </p>
                      <p className="text-xs text-slate-500 truncate">
                        {tx.type === 'income' ? 'Income' : 'Expense'} · {tx.category} ·{' '}
                        {tx.paymentMethod} · {formatShortDate(tx.date)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`text-sm font-semibold tabular-nums shrink-0 ${
                      tx.type === 'income' ? 'text-emerald-700' : 'text-slate-900'
                    }`}
                  >
                    {tx.type === 'income' ? '+' : '-'}
                    {formatCurrency(tx.amount, currency)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
