import React, { useEffect, useState } from 'react';
import { CheckCircle2, Database, LogOut, Trash2 } from 'lucide-react';
import { getCurrencyMeta } from '../lib/formatters';
import {
  CURRENCIES,
  CurrencyCode,
  MAX_AMOUNT,
  MAX_DISPLAY_NAME_LENGTH,
  UserProfileSettings,
} from '../types/finance';

interface SettingsViewProps {
  profile: UserProfileSettings;
  isDemoMode: boolean;
  transactionCount: number;
  onSaveSettings: (
    updates: Partial<
      Pick<
        UserProfileSettings,
        'displayName' | 'currency' | 'monthlyBudget' | 'budgetAlertThreshold'
      >
    >
  ) => Promise<void>;
  onLoadSampleData: () => Promise<void>;
  onClearAllTransactions: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSignInGoogle: () => Promise<void>;
}

export function SettingsView({
  profile,
  isDemoMode,
  transactionCount,
  onSaveSettings,
  onLoadSampleData,
  onClearAllTransactions,
  onSignOut,
  onSignInGoogle,
}: SettingsViewProps) {
  const [displayName, setDisplayName] = useState(profile.displayName);
  const [currency, setCurrency] = useState<CurrencyCode>(profile.currency);
  const [monthlyBudget, setMonthlyBudget] = useState(String(profile.monthlyBudget));
  const [alertThreshold, setAlertThreshold] = useState(String(profile.budgetAlertThreshold));
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [busyAction, setBusyAction] = useState(false);
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    setDisplayName(profile.displayName);
    setCurrency(profile.currency);
    setMonthlyBudget(String(profile.monthlyBudget));
    setAlertThreshold(String(profile.budgetAlertThreshold));
  }, [profile]);

  const currencyMeta = getCurrencyMeta(currency);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(null);
    try {
      await onSaveSettings({
        displayName: displayName.trim().slice(0, MAX_DISPLAY_NAME_LENGTH),
        currency,
        monthlyBudget: Math.min(MAX_AMOUNT, Math.max(0, Number(monthlyBudget) || 0)),
        budgetAlertThreshold: Math.min(100, Math.max(50, Number(alertThreshold) || 80)),
      });
      setSavedNotice('Your profile and budget settings have been saved.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
        <h2 className="text-lg font-semibold text-slate-900">Profile & Financial Preferences</h2>
        <p className="text-sm text-slate-500 mt-1 mb-6">
          Manage your display name, preferred currency (default ₹), and monthly budget limits.
        </p>

        {savedNotice && (
          <div className="mb-5 flex items-center gap-2 p-3.5 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{savedNotice}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Full Name / Display Name
            </label>
            <input
              type="text"
              required
              maxLength={MAX_DISPLAY_NAME_LENGTH}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Account Email
            </label>
            <input
              type="text"
              disabled
              value={profile.email || (isDemoMode ? 'Demo Preview Mode' : 'Not available')}
              className="w-full px-3.5 py-2.5 text-sm border border-slate-200 rounded-lg bg-slate-50 text-slate-500"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Currency Setting
              </label>
              <select
                value={currency}
                onChange={(e) => setCurrency(e.target.value as CurrencyCode)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-sky-500"
              >
                {CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Monthly Budget Limit ({currencyMeta.symbol})
              </label>
              <input
                type="number"
                min="0"
                max={MAX_AMOUNT}
                step="100"
                value={monthlyBudget}
                onChange={(e) => setMonthlyBudget(e.target.value)}
                className="w-full px-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 tabular-nums"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1.5">
              Budget Warning Alert Threshold ({alertThreshold}%)
            </label>
            <input
              type="range"
              min="50"
              max="100"
              step="5"
              value={alertThreshold}
              onChange={(e) => setAlertThreshold(e.target.value)}
              className="w-full accent-[#0f294a]"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] disabled:opacity-60 rounded-lg transition-colors"
          >
            {saving ? 'Saving Settings...' : 'Save Settings'}
          </button>
        </form>
      </section>

      <aside className="lg:col-span-5 space-y-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <h3 className="text-base font-semibold text-slate-900">Sample Data & Ledger Tools</h3>
          <p className="text-sm text-slate-500">
            Load sample Indian Rupee transactions for demonstration, or clear all entries to start fresh. You currently have{' '}
            <span className="font-semibold text-slate-900 tabular-nums">{transactionCount}</span>{' '}
            {transactionCount === 1 ? 'transaction' : 'transactions'}.
          </p>

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={busyAction}
              onClick={async () => {
                setBusyAction(true);
                try {
                  await onLoadSampleData();
                  setSavedNotice('Sample demonstration transactions loaded.');
                } finally {
                  setBusyAction(false);
                }
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-[#0f294a] bg-sky-50 hover:bg-sky-100 border border-sky-200 rounded-lg transition-colors"
            >
              <Database className="w-4 h-4" />
              Load Sample Demonstration Data
            </button>

            {transactionCount > 0 && (
              <>
                {confirmClear ? (
                  <div className="p-3 rounded-lg bg-red-50 border border-red-200 space-y-2">
                    <p className="text-xs font-medium text-red-900">
                      Delete all {transactionCount} recorded transactions? This cannot be undone.
                    </p>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={busyAction}
                        onClick={async () => {
                          setBusyAction(true);
                          try {
                            await onClearAllTransactions();
                            setConfirmClear(false);
                            setSavedNotice('All transactions cleared.');
                          } finally {
                            setBusyAction(false);
                          }
                        }}
                        className="px-3 py-1.5 text-xs font-semibold text-white bg-red-600 hover:bg-red-700 rounded-md"
                      >
                        Yes, Delete All
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(false)}
                        className="px-3 py-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmClear(true)}
                    className="inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium text-red-700 bg-white hover:bg-red-50 border border-red-200 rounded-lg transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                    Clear All Transactions
                  </button>
                )}
              </>
            )}
          </div>
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6 space-y-3">
          <h3 className="text-base font-semibold text-slate-900">Account & Privacy</h3>
          <p className="text-xs text-slate-500 leading-relaxed">
            Smart Expense Assistant is a personal expense management tool. It never asks for or stores bank passwords, ATM PINs, or OTPs.
          </p>

          {isDemoMode ? (
            <button
              type="button"
              onClick={onSignInGoogle}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] rounded-lg transition-colors"
            >
              Sign in with Google to Sync Cloud Storage
            </button>
          ) : (
            <button
              type="button"
              onClick={onSignOut}
              className="inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 text-sm font-medium text-slate-700 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          )}
        </section>
      </aside>
    </div>
  );
}
