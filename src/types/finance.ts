export const EXPENSE_CATEGORIES = [
  'Food',
  'Travel',
  'Shopping',
  'Education',
  'Bills',
  'Entertainment',
  'Health',
  'Other',
] as const;

export const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Investments',
  'Gift',
  'Other',
] as const;

export const EXPENSE_PAYMENT_METHODS = [
  'UPI',
  'Cash',
  'Debit Card',
  'Credit Card',
  'Net Banking',
  'Wallet',
] as const;

export const INCOME_PAYMENT_METHODS = [
  'Bank Transfer',
  'UPI',
  'Cash',
  'Cheque',
  'Other',
] as const;

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee (₹)', locale: 'en-IN' },
  { code: 'USD', symbol: '$', name: 'US Dollar ($)', locale: 'en-US' },
  { code: 'EUR', symbol: '€', name: 'Euro (€)', locale: 'de-DE' },
  { code: 'GBP', symbol: '£', name: 'British Pound (£)', locale: 'en-GB' },
] as const;

export type ExpenseCategory = (typeof EXPENSE_CATEGORIES)[number];
export type IncomeCategory = (typeof INCOME_CATEGORIES)[number];
export type CurrencyCode = (typeof CURRENCIES)[number]['code'];
export type TransactionType = 'expense' | 'income';

export type NavigationTab =
  | 'dashboard'
  | 'add-expense'
  | 'income'
  | 'history'
  | 'budget'
  | 'reports'
  | 'assistant'
  | 'settings';

export const MAX_DISPLAY_NAME_LENGTH = 80;
export const MAX_EMAIL_LENGTH = 160;
export const MAX_SOURCE_LENGTH = 100;
export const MAX_DESCRIPTION_LENGTH = 300;
export const MAX_AMOUNT = 100000000;
export const DATE_REGEX = /^[0-9]{4}-[0-9]{2}-[0-9]{2}$/;

export interface TransactionRecord {
  id: string;
  userId: string;
  type: TransactionType;
  amount: number;
  date: string; // YYYY-MM-DD
  category: string;
  paymentMethod: string;
  source: string;
  description: string;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface TransactionInput {
  type: TransactionType;
  amount: number;
  date: string;
  category: string;
  paymentMethod: string;
  source: string;
  description: string;
}

export interface UserProfileSettings {
  uid: string;
  displayName: string;
  email: string;
  currency: CurrencyCode;
  monthlyBudget: number;
  budgetAlertThreshold: number;
}

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Food: '#0284c7', // sky-600
  Travel: '#0f294a', // deep navy
  Shopping: '#38bdf8', // light sky-400
  Education: '#1d4ed8', // royal blue-700
  Bills: '#334155', // slate-700
  Entertainment: '#0ea5e9', // sky-500
  Health: '#0d9488', // teal-600
  Other: '#64748b', // slate-500
};
