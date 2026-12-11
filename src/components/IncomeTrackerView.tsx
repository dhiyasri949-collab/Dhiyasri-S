import React, { useState } from 'react';
import { CheckCircle2, Pencil, PlusCircle, Trash2 } from 'lucide-react';
import { formatCurrency, formatShortDate, getCurrencyMeta, getTodayISO } from '../lib/formatters';
import {
  CurrencyCode,
  INCOME_CATEGORIES,
  INCOME_PAYMENT_METHODS,
  MAX_AMOUNT,
  MAX_DESCRIPTION_LENGTH,
  MAX_SOURCE_LENGTH,
  TransactionInput,
  TransactionRecord,
} from '../types/finance';
import { CategoryIcon } from './CategoryIcon';

interface IncomeTrackerViewProps {
  currency: CurrencyCode;
  transactions: TransactionRecord[];
  onAddIncome: (input: TransactionInput) => Promise<void>;
  onEditTransaction: (tx: TransactionRecord) => void;
  onDeleteTransaction: (id: string) => Promise<void>;
}

export function IncomeTrackerView({
  currency,
  transactions,
  onAddIncome,
  onEditTransaction,
  onDeleteTransaction,
}: IncomeTrackerViewProps) {
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [source, setSource] = useState('');
  const [category, setCategory] = useState<string>('Salary');
  const [paymentMethod, setPaymentMethod] = useState<string>('Bank Transfer');
  const [description, setDescription] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const currencyMeta = getCurrencyMeta(currency);
  const incomeEntries = transactions.filter((t) => t.type === 'income');
  const totalIncome = incomeEntries.reduce((sum, item) => sum + item.amount, 0);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > MAX_AMOUNT) {
      setErrorMsg('Please enter a valid income amount above 0.');
      return;
    }
    if (!source.trim()) {
      setErrorMsg('Please enter the income source (e.g., Monthly Salary or Freelance).');
      return;
    }

    setSaving(true);
    setErrorMsg(null);
    setSavedNotice(null);

    try {
      await onAddIncome({
        type: 'income',
        amount: numericAmount,
        date,
        category,
        paymentMethod,
        source: source.trim().slice(0, MAX_SOURCE_LENGTH),
        description: description.trim().slice(0, MAX_DESCRIPTION_LENGTH),
      });
      setSavedNotice(`Recorded ${formatCurrency(numericAmount, currency)} from ${source.trim()}.`);
      setAmount('');
      setSource('');
      setDescription('');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save income.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-slate-900">Record Income</h2>
        <p className="text-sm text-slate-500 mt-1 mb-5">
          Add salary credits, freelance payouts, or other earnings to keep your available balance accurate.
        </p>

        {savedNotice && (
          <div className="mb-4 flex items-center gap-2.5 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        {errorMsg && (
          <div className="mb-4 p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
            {errorMsg}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Amount ({currencyMeta.symbol})
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">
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
                  placeholder="50000"
                  className="w-full pl-8 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 tabular-nums"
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
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Income Source
            </label>
            <input
              type="text"
              required
              maxLength={MAX_SOURCE_LENGTH}
              value={source}
              onChange={(e) => setSource(e.target.value)}
              placeholder="e.g. Monthly Salary, Client Invoice, Interest"
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {INCOME_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Received Via</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {INCOME_PAYMENT_METHODS.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Note (optional)
            </label>
            <textarea
              rows={2}
              maxLength={MAX_DESCRIPTION_LENGTH}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Additional details..."
              className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 resize-none"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-sky-600 hover:bg-sky-700 disabled:opacity-60 rounded-lg transition-colors"
          >
            <PlusCircle className="w-4 h-4" />
            {saving ? 'Recording...' : 'Save Income'}
          </button>
        </form>
      </section>

      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h3 className="text-base font-semibold text-slate-900">Recorded Income Entries</h3>
            <p className="text-xs text-slate-500 mt-0.5">
              {incomeEntries.length} total {incomeEntries.length === 1 ? 'entry' : 'entries'}
            </p>
          </div>
          <div className="text-right">
            <span className="text-xs text-slate-500 block">Total Recorded Income</span>
            <span className="text-lg font-bold text-emerald-700 tabular-nums">
              {formatCurrency(totalIncome, currency)}
            </span>
          </div>
        </div>

        {incomeEntries.length === 0 ? (
          <div className="py-12 text-center text-sm text-slate-500">
            No income recorded yet. Use the form on the left to log your first income source.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 mt-2">
            {incomeEntries.map((tx) => (
              <div
                key={tx.id}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-lg bg-sky-50 text-sky-700 flex items-center justify-center shrink-0">
                    <CategoryIcon category={tx.category} type="income" className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900 truncate">
                      {tx.source || tx.category}
                    </p>
                    <p className="text-xs text-slate-500 truncate">
                      {tx.category} · {tx.paymentMethod} · {formatShortDate(tx.date)}
                      {tx.description ? ` · ${tx.description}` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                  <span className="text-sm font-bold text-emerald-700 tabular-nums">
                    +{formatCurrency(tx.amount, currency)}
                  </span>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => onEditTransaction(tx)}
                      className="p-2 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors"
                      aria-label="Edit income entry"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    {confirmDeleteId === tx.id ? (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={async () => {
                            await onDeleteTransaction(tx.id);
                            setConfirmDeleteId(null);
                          }}
                          className="px-2.5 py-1 text-xs font-medium text-white bg-red-600 hover:bg-red-700 rounded-md"
                        >
                          Delete
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className="px-2 py-1 text-xs text-slate-600 hover:text-slate-900"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(tx.id)}
                        className="p-2 rounded-lg text-slate-500 hover:text-red-600 hover:bg-red-50 transition-colors"
                        aria-label="Delete income entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
