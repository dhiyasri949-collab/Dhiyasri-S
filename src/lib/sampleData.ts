import {
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
  INCOME_CATEGORIES,
  INCOME_PAYMENT_METHODS,
  MAX_AMOUNT,
  MAX_DESCRIPTION_LENGTH,
  MAX_SOURCE_LENGTH,
  TransactionInput,
  TransactionRecord,
} from '../types/finance';
import { getCurrentMonthISO, getPreviousMonthISO, getTodayISO } from './formatters';

function shiftDay(baseDateISO: string, daysBack: number): string {
  const [y, m, d] = baseDateISO.split('-').map(Number);
  const date = new Date(y, m - 1, Math.max(1, d - daysBack));
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate()
  ).padStart(2, '0')}`;
}

export function buildSampleTransactions(): TransactionInput[] {
  const today = getTodayISO();
  const currMonth = getCurrentMonthISO();
  const prevMonth = getPreviousMonthISO(currMonth);

  return [
    {
      type: 'income',
      amount: 68000,
      date: `${currMonth}-01`,
      category: 'Salary',
      paymentMethod: 'Bank Transfer',
      source: 'Monthly Salary',
      description: 'December salary credit',
    },
    {
      type: 'expense',
      amount: 4200,
      date: `${currMonth}-03`,
      category: 'Bills',
      paymentMethod: 'UPI',
      source: 'BESCOM & Broadband',
      description: 'Electricity bill and fiber internet recharge',
    },
    {
      type: 'expense',
      amount: 1850,
      date: shiftDay(today, 4),
      category: 'Food',
      paymentMethod: 'UPI',
      source: 'FreshMart Groceries',
      description: 'Weekly fruits, vegetables, and pantry staples',
    },
    {
      type: 'expense',
      amount: 950,
      date: shiftDay(today, 2),
      category: 'Travel',
      paymentMethod: 'UPI',
      source: 'Metro & Auto',
      description: 'Metro card top-up and local commute',
    },
    {
      type: 'expense',
      amount: 3400,
      date: shiftDay(today, 1),
      category: 'Shopping',
      paymentMethod: 'Debit Card',
      source: 'Apparel Store',
      description: 'Winter jacket and running socks',
    },
    {
      type: 'expense',
      amount: 1299,
      date: today,
      category: 'Health',
      paymentMethod: 'UPI',
      source: 'Apollo Pharmacy',
      description: 'Vitamins and routine prescription refill',
    },
    {
      type: 'income',
      amount: 12000,
      date: `${prevMonth}-18`,
      category: 'Freelance',
      paymentMethod: 'Bank Transfer',
      source: 'UI Consulting',
      description: 'Weekend design review project',
    },
    {
      type: 'expense',
      amount: 1100,
      date: `${prevMonth}-15`,
      category: 'Food',
      paymentMethod: 'UPI',
      source: 'Local Cafe & Groceries',
      description: 'Prior month food baseline for comparison',
    },
  ];
}

export function buildLocalDemoRecords(): TransactionRecord[] {
  return buildSampleTransactions().map((item, idx) => ({
    ...item,
    id: `demo_${idx + 1}`,
    userId: 'demo_user',
  }));
}

export function sanitizeTransactionInput(input: TransactionInput): TransactionInput {
  const type = input.type === 'income' ? 'income' : 'expense';
  const rawAmount = Number(input.amount);
  const amount = Math.min(MAX_AMOUNT, Math.max(0.01, Number.isFinite(rawAmount) ? Number(rawAmount.toFixed(2)) : 1));
  const date = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/.test(input.date) ? input.date : getTodayISO();

  const allowedCategories: readonly string[] =
    type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const category = allowedCategories.includes(input.category) ? input.category : 'Other';

  const allowedMethods: readonly string[] =
    type === 'expense' ? EXPENSE_PAYMENT_METHODS : INCOME_PAYMENT_METHODS;
  const paymentMethod = allowedMethods.includes(input.paymentMethod)
    ? input.paymentMethod
    : type === 'expense'
      ? 'UPI'
      : 'Bank Transfer';

  const source = (input.source || '').trim().slice(0, MAX_SOURCE_LENGTH);
  const description = (input.description || '').trim().slice(0, MAX_DESCRIPTION_LENGTH);

  return {
    type,
    amount,
    date,
    category,
    paymentMethod,
    source,
    description,
  };
}
