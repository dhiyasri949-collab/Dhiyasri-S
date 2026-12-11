import React, { useState } from 'react';
import { CheckCircle2, PlusCircle } from 'lucide-react';
import { formatCurrency, formatShortDate, getCurrencyMeta, getTodayISO } from '../lib/formatters';
import {
  CurrencyCode,
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
  MAX_AMOUNT,
  MAX_DESCRIPTION_LENGTH,
  MAX_SOURCE_LENGTH,
  TransactionInput,
  TransactionRecord,
} from '../types/finance';
import { CategoryIcon } from './CategoryIcon';

interface AddExpenseViewProps {
  currency: CurrencyCode;
  transactions: TransactionRecord[];
  onAddExpense: (input: TransactionInput) => Promise<void>;
  onViewHistory: () => void;
}

export function AddExpenseView({
  currency,
  transactions,
  onAddExpense,
  onViewHistory,
}: AddExpenseViewProps) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [category, setCategory] = useState<string>('Food');
  const [paymentMethod, setPaymentMethod] = useState<string>('UPI');
  const [source, setSource] = useState('');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currencyMeta = getCurrencyMeta(currency);
  const recentExpenses = transactions.filter((t) => t.type === 'expense').slice(0, 6);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > MAX_AMOUNT) {
      setErrorMsg(`Please enter a valid expense amount above 0.`);
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setSavedNotice(null);

    try {
      await onAddExpense({
        type: 'expense',
        amount: numericAmount,
        date,
        category,
        paymentMethod,
        source: source.trim().slice(0, MAX_SOURCE_LENGTH),
        description: description.trim().slice(0, MAX_DESCRIPTION_LENGTH),
      });
      setSavedNotice(
        `Saved ${formatCurrency(numericAmount, currency)} under ${category}.`
      );
      setAmount('');
      setSource('');
      setDescription('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save expense.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-slate-900">Record New Expense</h2>
          <p className="text-sm text-slate-500 mt-1">
            Log daily spending by category and payment method. Your dashboard balance and monthly budget update immediately.
          </p>
        </div>

        {savedNotice && (
          <div className="mb-5 flex items-center gap-2.5 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-5 p-3.5 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Amount ({currencyMeta.symbol})
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">
                  {currencyMeta.symbol}
                </span>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={MAX_AMOUNT}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="450"
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Expense Category
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {EXPENSE_CATEGORIES.map((cat) => {
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`flex items-center gap-2 px-3 py-2.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#0f294a] text-white border-[#0f294a]'
                        : 'bg-white text-slate-700 border-slate-200 hover:border-sky-300 hover:bg-sky-50/50'
                    }`}
                  >
                    <CategoryIcon category={cat} className="w-4 h-4 shrink-0" />
                    <span className="truncate">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              >
                {EXPENSE_PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Merchant or Store (optional)
              </label>
              <input
                type="text"
                maxLength={MAX_SOURCE_LENGTH}
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder="e.g. Local Supermarket, Uber"
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Description or Note
            </label>
            <textarea
              rows={3}
              maxLength={MAX_DESCRIPTION_LENGTH}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What was this expense for?"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] disabled:opacity-60 rounded-lg transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            {saving ? 'Saving Expense...' : 'Save Expense'}
          </button>
        </form>
      </section>

      <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-base font-semibold text-slate-900">Recent Expenses</h3>
          <button
            type="button"
            onClick={onViewHistory}
            className="text-xs font-medium text-sky-700 hover:text-sky-900"
          >
            View All
          </button>
        </div>

        {recentExpenses.length === 0 ? (
          <p className="text-sm text-slate-500 py-8 text-center">
            Your saved expenses will appear here immediately.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {recentExpenses.map((tx) => (
              <div key={tx.id} className="py-3 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-slate-100 text-[#0f294a] flex items-center justify-center shrink-0">
                    <CategoryIcon category={tx.category} className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 truncate">
                      {tx.source || tx.description || tx.category}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {tx.category} · {tx.paymentMethod} · {formatShortDate(tx.date)}
                    </p>
                  </div>
                </div>
                <span className="text-sm font-semibold text-slate-900 tabular-nums shrink-0">
                  -{formatCurrency(tx.amount, currency)}
                </span>
              </div>
            ))}
          </div>
        )}
      </aside>
    </div>
  );
}
