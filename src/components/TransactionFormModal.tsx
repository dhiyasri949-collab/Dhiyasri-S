import React, { useEffect, useState } from 'react';
import { Check, X } from 'lucide-react';
import { getCurrencyMeta, getTodayISO } from '../lib/formatters';
import {
  CurrencyCode,
  EXPENSE_CATEGORIES,
  EXPENSE_PAYMENT_METHODS,
  INCOME_CATEGORIES,
  INCOME_PAYMENT_METHODS,
  MAX_AMOUNT,
  MAX_DESCRIPTION_LENGTH,
  MAX_SOURCE_LENGTH,
  TransactionInput,
  TransactionRecord,
  TransactionType,
} from '../types/finance';
import { CategoryIcon } from './CategoryIcon';

interface TransactionFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (input: TransactionInput) => Promise<void>;
  currency: CurrencyCode;
  initialType?: TransactionType;
  editingTransaction?: TransactionRecord | null;
}

export function TransactionFormModal({
  isOpen,
  onClose,
  onSubmit,
  currency,
  initialType = 'expense',
  editingTransaction = null,
}: TransactionFormModalProps) {
  const [type, setType] = useState<TransactionType>(initialType);
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(getTodayISO());
  const [category, setCategory] = useState<string>('Food');
  const [paymentMethod, setPaymentMethod] = useState<string>('UPI');
  const [source, setSource] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const currencyMeta = getCurrencyMeta(currency);

  useEffect(() => {
    if (!isOpen) return;
    if (editingTransaction) {
      setType(editingTransaction.type);
      setAmount(String(editingTransaction.amount));
      setDate(editingTransaction.date);
      setCategory(editingTransaction.category);
      setPaymentMethod(editingTransaction.paymentMethod);
      setSource(editingTransaction.source);
      setDescription(editingTransaction.description);
    } else {
      setType(initialType);
      setAmount('');
      setDate(getTodayISO());
      setCategory(initialType === 'expense' ? 'Food' : 'Salary');
      setPaymentMethod(initialType === 'expense' ? 'UPI' : 'Bank Transfer');
      setSource('');
      setDescription('');
    }
    setErrorMsg(null);
  }, [isOpen, editingTransaction, initialType]);

  if (!isOpen) return null;

  const handleTypeSwitch = (nextType: TransactionType) => {
    setType(nextType);
    if (nextType === 'expense') {
      if (!EXPENSE_CATEGORIES.includes(category as (typeof EXPENSE_CATEGORIES)[number])) {
        setCategory('Food');
      }
      if (!EXPENSE_PAYMENT_METHODS.includes(paymentMethod as (typeof EXPENSE_PAYMENT_METHODS)[number])) {
        setPaymentMethod('UPI');
      }
    } else {
      if (!INCOME_CATEGORIES.includes(category as (typeof INCOME_CATEGORIES)[number])) {
        setCategory('Salary');
      }
      if (!INCOME_PAYMENT_METHODS.includes(paymentMethod as (typeof INCOME_PAYMENT_METHODS)[number])) {
        setPaymentMethod('Bank Transfer');
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    if (!Number.isFinite(numericAmount) || numericAmount <= 0 || numericAmount > MAX_AMOUNT) {
      setErrorMsg(`Enter a valid amount between 1 and ${MAX_AMOUNT.toLocaleString('en-IN')}.`);
      return;
    }
    if (!date) {
      setErrorMsg('Please select a transaction date.');
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);
    try {
      await onSubmit({
        type,
        amount: numericAmount,
        date,
        category,
        paymentMethod,
        source: source.trim().slice(0, MAX_SOURCE_LENGTH),
        description: description.trim().slice(0, MAX_DESCRIPTION_LENGTH),
      });
      onClose();
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Could not save transaction.');
    } finally {
      setSubmitting(false);
    }
  };

  const categories = type === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const methods = type === 'expense' ? EXPENSE_PAYMENT_METHODS : INCOME_PAYMENT_METHODS;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="tx-modal-title"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl shadow-xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-[#0b172a] text-white">
          <h2 id="tx-modal-title" className="text-base font-semibold">
            {editingTransaction
              ? 'Edit Transaction'
              : type === 'expense'
                ? 'Add Expense'
                : 'Record Income'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
            aria-label="Close modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 max-h-[82vh] overflow-y-auto">
          <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100 rounded-lg">
            <button
              type="button"
              onClick={() => handleTypeSwitch('expense')}
              className={`py-2 text-sm font-medium rounded-md transition-colors ${
                type === 'expense'
                  ? 'bg-[#0f294a] text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => handleTypeSwitch('income')}
              className={`py-2 text-sm font-medium rounded-md transition-colors ${
                type === 'income'
                  ? 'bg-sky-600 text-white'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Income
            </button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700">
              {errorMsg}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Amount ({currencyMeta.symbol})
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 font-medium">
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
                  placeholder="0.00"
                  className="w-full pl-8 pr-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 tabular-nums"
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
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              {type === 'expense' ? 'Category' : 'Income Category'}
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {categories.map((cat) => {
                const selected = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`flex items-center gap-2 px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                      selected
                        ? 'border-sky-600 bg-sky-50 text-sky-900'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <CategoryIcon category={cat} type={type} className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {type === 'expense' ? 'Payment Method' : 'Received Via'}
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              >
                {methods.map((method) => (
                  <option key={method} value={method}>
                    {method}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                {type === 'expense' ? 'Merchant / Title (optional)' : 'Income Source'}
              </label>
              <input
                type="text"
                maxLength={MAX_SOURCE_LENGTH}
                value={source}
                onChange={(e) => setSource(e.target.value)}
                placeholder={type === 'expense' ? 'e.g. Swiggy, Metro, Pharmacy' : 'e.g. Employer, Client'}
                className="w-full px-3 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Description or Note
            </label>
            <textarea
              rows={2}
              maxLength={MAX_DESCRIPTION_LENGTH}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Add helpful context for this entry..."
              className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-sky-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#0f294a] hover:bg-[#173a66] disabled:opacity-60 rounded-lg transition-colors"
            >
              <Check className="w-4 h-4" />
              {submitting ? 'Saving...' : editingTransaction ? 'Save Changes' : 'Save Entry'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
