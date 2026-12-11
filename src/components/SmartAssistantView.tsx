import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  Lightbulb,
  PiggyBank,
  TrendingUp,
} from 'lucide-react';
import { generateSmartInsights } from '../lib/analytics';
import { formatCurrency, getMonthLabel } from '../lib/formatters';
import { CurrencyCode, TransactionRecord } from '../types/finance';
import { CategoryIcon } from './CategoryIcon';

interface SmartAssistantViewProps {
  currency: CurrencyCode;
  activeMonth: string;
  monthlyBudget: number;
  alertThreshold: number;
  transactions: TransactionRecord[];
  onAddExpense: () => void;
}

export function SmartAssistantView({
  currency,
  activeMonth,
  monthlyBudget,
  alertThreshold,
  transactions,
  onAddExpense,
}: SmartAssistantViewProps) {
  const insights = generateSmartInsights(
    transactions,
    activeMonth,
    monthlyBudget,
    alertThreshold,
    currency
  );

  return (
    <div className="space-y-6">
      {/* Budget Pacing & Reminder Hero Card */}
      <section
        className={`rounded-xl border p-6 ${
          insights.budgetReminder.severity === 'exceeded'
            ? 'bg-red-50 border-red-200 text-red-950'
            : insights.budgetReminder.severity === 'warning'
              ? 'bg-amber-50 border-amber-200 text-amber-950'
              : 'bg-[#0b172a] border-[#0b172a] text-white'
        }`}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center shrink-0 ${
                insights.budgetReminder.severity === 'exceeded'
                  ? 'bg-red-100 text-red-700'
                  : insights.budgetReminder.severity === 'warning'
                    ? 'bg-amber-100 text-amber-700'
                    : 'bg-sky-500/20 text-sky-300'
              }`}
            >
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <p
                className={`text-xs font-medium ${
                  insights.budgetReminder.severity === 'healthy'
                    ? 'text-sky-300'
                    : 'text-slate-600'
                }`}
              >
                Budget Reminder · {getMonthLabel(activeMonth)}
              </p>
              <h2 className="text-lg font-semibold mt-0.5">{insights.budgetReminder.headline}</h2>
              <p
                className={`text-sm mt-1 ${
                  insights.budgetReminder.severity === 'healthy'
                    ? 'text-slate-300'
                    : 'text-slate-700'
                }`}
              >
                {insights.budgetReminder.detail}
              </p>
            </div>
          </div>

          {insights.budgetReminder.dailySafeSpend !== null && (
            <div
              className={`rounded-lg px-4 py-3 shrink-0 ${
                insights.budgetReminder.severity === 'healthy'
                  ? 'bg-white/10 text-white'
                  : 'bg-white/80 text-slate-900 border border-slate-200'
              }`}
            >
              <span className="text-xs opacity-80 block">Safe Daily Allowance</span>
              <span className="text-xl font-bold tabular-nums">
                {formatCurrency(insights.budgetReminder.dailySafeSpend, currency)}
              </span>
            </div>
          )}
        </div>
      </section>

      {!insights.hasEnoughData ? (
        <section className="bg-white border border-slate-200 rounded-xl p-10 text-center">
          <PiggyBank className="w-10 h-10 text-sky-600 mx-auto mb-3" />
          <h3 className="text-base font-semibold text-slate-900">
            Log expenses to unlock personalized insights
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto mt-1 mb-5">
            Once you record a few expenses in {getMonthLabel(activeMonth)}, Smart Expense Assistant will highlight your top category, detect unusual spikes, and suggest ways to save.
          </p>
          <button
            type="button"
            onClick={onAddExpense}
            className="px-5 py-2.5 text-sm font-semibold text-white bg-[#0f294a] hover:bg-[#173a66] rounded-lg transition-colors"
          >
            Add First Expense
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Highest Spending Category + Unusual Increases */}
          <div className="lg:col-span-5 space-y-6">
            {insights.highestCategory && (
              <section className="bg-white border border-slate-200 rounded-xl p-6">
                <div className="flex items-center gap-2 text-xs font-medium text-sky-700 mb-3">
                  <TrendingUp className="w-4 h-4" />
                  <span>Highest Spending Category</span>
                </div>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-xl bg-sky-50 text-[#0f294a] flex items-center justify-center">
                      <CategoryIcon category={insights.highestCategory.category} className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-bold text-slate-900">
                        {insights.highestCategory.category}
                      </h3>
                      <p className="text-xs text-slate-500 tabular-nums">
                        {insights.highestCategory.percentage.toFixed(1)}% of monthly expenses ·{' '}
                        {insights.highestCategory.count}{' '}
                        {insights.highestCategory.count === 1 ? 'entry' : 'entries'}
                      </p>
                    </div>
                  </div>
                  <span className="text-xl font-bold text-slate-900 tabular-nums">
                    {formatCurrency(insights.highestCategory.amount, currency)}
                  </span>
                </div>
              </section>
            )}

            <section className="bg-white border border-slate-200 rounded-xl p-6">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-700 mb-4">
                <AlertTriangle className="w-4 h-4 text-amber-600" />
                <span>Unusual Spending Increases</span>
              </div>

              {insights.unusualIncreases.length === 0 ? (
                <div className="flex items-start gap-2.5 text-sm text-slate-600">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <p>
                    No unusual spikes detected compared to last month. Your category spending looks steady.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {insights.unusualIncreases.map((item) => (
                    <div key={item.category} className="py-3 first:pt-0 last:pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-slate-900">
                          {item.category}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700 tabular-nums">
                          <ArrowUpRight className="w-3.5 h-3.5" />+{item.percentChange.toFixed(0)}%
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-1 tabular-nums">
                        Up by {formatCurrency(item.deltaAmount, currency)} ({formatCurrency(item.previousAmount, currency)} last month → {formatCurrency(item.currentAmount, currency)} this month).
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* Practical Money-Saving Suggestions */}
          <section className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6">
            <div className="flex items-center gap-2 text-xs font-medium text-sky-700 mb-1">
              <Lightbulb className="w-4 h-4" />
              <span>Practical Ways to Save Money</span>
            </div>
            <h3 className="text-base font-semibold text-slate-900 mb-4">
              Actionable recommendations based on your top spending areas
            </h3>

            <div className="divide-y divide-slate-100">
              {insights.savingTips.map((tip) => (
                <div key={tip.category} className="py-4 first:pt-1 last:pb-1">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-medium text-sky-700">{tip.category}</span>
                      <span className="text-slate-300" aria-hidden="true">·</span>
                      <h4 className="text-sm font-semibold text-slate-900">{tip.title}</h4>
                    </div>
                    {tip.estimatedMonthlySaving > 0 && (
                      <span className="text-xs font-semibold text-emerald-700 tabular-nums">
                        Potential saving ~{formatCurrency(tip.estimatedMonthlySaving, currency)}/mo
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-slate-600">{tip.detail}</p>
                </div>
              ))}
            </div>
          </section>
        </div>
      )}
    </div>
  );
}
