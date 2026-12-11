import React, { useEffect, useState } from 'react';
import { AlertTriangle, CheckCircle2, ShieldAlert } from 'lucide-react';
import { calculateCategoryBreakdown, calculateDashboardMetrics } from '../lib/analytics';
import { formatCurrency, getCurrencyMeta, getMonthLabel } from '../lib/formatters';
import { CurrencyCode, MAX_AMOUNT, TransactionRecord } from '../types/finance';

interface MonthlyBudgetViewProps {
  currency: CurrencyCode;
  activeMonth: string;
  monthlyBudget: number;
  alertThreshold: number;
  transactions: TransactionRecord[];
  onSaveBudget: (monthlyBudget: number, alertThreshold: number) => Promise<void>;
}

export function MonthlyBudgetView({
  currency,
  activeMonth,
  monthlyBudget,
  alertThreshold,
  transactions,
  onSaveBudget,
}: MonthlyBudgetViewProps) {
  const [budgetInput, setBudgetInput] = useState(String(monthlyBudget));
  const [thresholdInput, setThresholdInput] = useState(String(alertThreshold));
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  useEffect(() => {
    setBudgetInput(String(monthlyBudget));
    setThresholdInput(String(alertThreshold));
  }, [monthlyBudget, alertThreshold]);

  const currencyMeta = getCurrencyMeta(currency);
  const metrics = calculateDashboardMetrics(
    transactions,
    activeMonth,
    monthlyBudget,
    alertThreshold
  );
  const categories = calculateCategoryBreakdown(transactions, activeMonth);
  const clampedPct = Math.min(100, Math.max(0, metrics.budgetPercentUsed));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(budgetInput);
    const thresh = Number(thresholdInput);
    if (!Number.isFinite(val) || val < 0 || val > MAX_AMOUNT) return;

    setSaving(true);
    setSavedMsg(null);
    try {
      await onSaveBudget(val, Math.min(100, Math.max(50, Math.round(thresh || 80))));
      setSavedMsg('Monthly budget limit updated.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Status Banner */}
      {metrics.budgetLimit > 0 && metrics.budgetStatus === 'exceeded' && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-200 text-red-900"
        >
          <ShieldAlert className="w-5 h-5 text-red-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">
              Monthly Budget Exceeded ({metrics.budgetPercentUsed.toFixed(0)}% used)
            </p>
            <p className="text-sm text-red-800 mt-0.5">
              You have spent {formatCurrency(metrics.budgetSpent, currency)} in{' '}
              {getMonthLabel(activeMonth)}, exceeding your{' '}
              {formatCurrency(metrics.budgetLimit, currency)} limit by{' '}
              {formatCurrency(Math.abs(metrics.budgetRemaining), currency)}.
            </p>
          </div>
        </div>
      )}

      {metrics.budgetLimit > 0 && metrics.budgetStatus === 'warning' && (
        <div
          role="alert"
          className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-950"
        >
          <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold">
              Approaching Monthly Budget Limit ({metrics.budgetPercentUsed.toFixed(0)}% used)
            </p>
            <p className="text-sm text-amber-900 mt-0.5">
              You have {formatCurrency(metrics.budgetRemaining, currency)} remaining for{' '}
              {getMonthLabel(activeMonth)}. Consider slowing down non-essential purchases.
            </p>
          </div>
        </div>
      )}

      {/* Progress & Controls Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                {getMonthLabel(activeMonth)} Budget Progress
              </h2>
              <p className="text-sm text-slate-500 mt-0.5">
                Automatically calculated from your saved expenses for this month.
              </p>
            </div>
            <span
              className={`text-sm font-semibold tabular-nums ${
                metrics.budgetStatus === 'exceeded'
                  ? 'text-red-700'
                  : metrics.budgetStatus === 'warning'
                    ? 'text-amber-700'
                    : 'text-emerald-700'
              }`}
            >
              {metrics.budgetStatus === 'exceeded'
                ? 'Over Budget'
                : metrics.budgetStatus === 'warning'
                  ? 'Near Limit'
                  : 'Within Budget'}
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 py-4 border-y border-slate-100">
            <div>
              <span className="text-xs text-slate-500 block">Monthly Limit</span>
              <span className="text-xl font-bold text-slate-900 tabular-nums mt-1 block">
                {formatCurrency(metrics.budgetLimit, currency)}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">Total Spent</span>
              <span className="text-xl font-bold text-[#0f294a] tabular-nums mt-1 block">
                {formatCurrency(metrics.budgetSpent, currency)}
              </span>
            </div>
            <div>
              <span className="text-xs text-slate-500 block">
                {metrics.budgetRemaining >= 0 ? 'Remaining Budget' : 'Overspent By'}
              </span>
              <span
                className={`text-xl font-bold tabular-nums mt-1 block ${
                  metrics.budgetRemaining >= 0 ? 'text-emerald-700' : 'text-red-600'
                }`}
              >
                {formatCurrency(Math.abs(metrics.budgetRemaining), currency)}
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-2">
              <span>Utilization</span>
              <span className="tabular-nums font-semibold text-slate-900">
                {metrics.budgetPercentUsed.toFixed(1)}%
              </span>
            </div>
            <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all duration-300 ${
                  metrics.budgetStatus === 'exceeded'
                    ? 'bg-red-600'
                    : metrics.budgetStatus === 'warning'
                      ? 'bg-amber-500'
                      : 'bg-sky-600'
                }`}
                style={{ width: `${clampedPct}%` }}
              />
            </div>
            <p className="text-xs text-slate-500 mt-2">
              Warning triggers automatically at {alertThreshold}% of your monthly limit.
            </p>
          </div>

          <div className="pt-2">
            <h3 className="text-sm font-semibold text-slate-900 mb-3">
              Category Share of {getMonthLabel(activeMonth)} Spending
            </h3>
            {categories.length === 0 ? (
              <p className="text-sm text-slate-500">No expenses logged for this month yet.</p>
            ) : (
              <div className="space-y-3">
                {categories.map((cat) => {
                  const pctOfBudget =
                    metrics.budgetLimit > 0 ? (cat.amount / metrics.budgetLimit) * 100 : 0;
                  return (
                    <div key={cat.category} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-slate-800">{cat.category}</span>
                        <span className="text-slate-600 tabular-nums">
                          {formatCurrency(cat.amount, currency)}
                          {metrics.budgetLimit > 0
                            ? ` (${pctOfBudget.toFixed(1)}% of budget)`
                            : ''}
                        </span>
                      </div>
                      <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${Math.min(100, metrics.budgetLimit > 0 ? pctOfBudget : cat.percentage)}%`,
                            backgroundColor: cat.color,
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        <section className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6">
          <h3 className="text-base font-semibold text-slate-900">Set Monthly Spending Limit</h3>
          <p className="text-sm text-slate-500 mt-1 mb-5">
            Adjust your spending limit anytime. Changes sync with Settings and Dashboard automatically.
          </p>

          {savedMsg && (
            <div className="mb-4 flex items-center gap-2 p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              <span>{savedMsg}</span>
            </div>
          )}

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Monthly Budget Limit ({currencyMeta.symbol})
              </label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 font-semibold">
                  {currencyMeta.symbol}
                </span>
                <input
                  type="number"
                  min="0"
                  max={MAX_AMOUNT}
                  step="100"
                  required
                  value={budgetInput}
                  onChange={(e) => setBudgetInput(e.target.value)}
                  className="w-full pl-9 pr-3.5 py-2.5 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-sky-500 tabular-nums"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                Warning Alert Threshold ({thresholdInput}%)
              </label>
              <input
                type="range"
                min="50"
                max="100"
                step="5"
                value={thresholdInput}
                onChange={(e) => setThresholdInput(e.target.value)}
                className="w-full accent-[#0f294a]"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-1 tabular-nums">
                <span>50%</span>
                <span>75%</span>
                <span>100%</span>
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] disabled:opacity-60 rounded-lg transition-colors"
            >
              {saving ? 'Updating Budget...' : 'Save Budget Limit'}
            </button>
          </form>
        </section>
      </div>
    </div>
  );
}
