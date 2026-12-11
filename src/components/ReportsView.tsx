import React from 'react';
import {
  calculateCategoryBreakdown,
  calculateDashboardMetrics,
  calculateMonthlySeries,
  calculateWeeklySummary,
} from '../lib/analytics';
import { formatCurrency, formatShortDate, getMonthLabel } from '../lib/formatters';
import { CurrencyCode, TransactionRecord } from '../types/finance';
import { CategoryDonutChart, DailyBarChart, IncomeExpenseChart } from './Charts';

interface ReportsViewProps {
  currency: CurrencyCode;
  activeMonth: string;
  monthlyBudget: number;
  transactions: TransactionRecord[];
}

export function ReportsView({
  currency,
  activeMonth,
  monthlyBudget,
  transactions,
}: ReportsViewProps) {
  const weekly = calculateWeeklySummary(transactions);
  const metrics = calculateDashboardMetrics(transactions, activeMonth, monthlyBudget);
  const categoryBreakdown = calculateCategoryBreakdown(transactions, activeMonth);
  const monthlySeries = calculateMonthlySeries(transactions, 6, activeMonth);

  const monthExpenseCount = transactions.filter(
    (t) => t.type === 'expense' && t.date.startsWith(activeMonth)
  ).length;
  const avgExpense = monthExpenseCount > 0 ? metrics.monthExpenses / monthExpenseCount : 0;
  const savingsRate =
    metrics.monthIncome > 0
      ? ((metrics.monthIncome - metrics.monthExpenses) / metrics.monthIncome) * 100
      : 0;

  return (
    <div className="space-y-6">
      {/* Summary KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="text-xs font-medium text-slate-500">Weekly Expense Total</span>
          <p className="text-xl font-bold text-slate-900 tabular-nums mt-1">
            {formatCurrency(weekly.total, currency)}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Avg {formatCurrency(weekly.dailyAverage, currency)} / day
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="text-xs font-medium text-slate-500">
            {getMonthLabel(activeMonth)} Expenses
          </span>
          <p className="text-xl font-bold text-[#0f294a] tabular-nums mt-1">
            {formatCurrency(metrics.monthExpenses, currency)}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            {monthExpenseCount} {monthExpenseCount === 1 ? 'transaction' : 'transactions'} · Avg{' '}
            {formatCurrency(avgExpense, currency)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="text-xs font-medium text-slate-500">
            {getMonthLabel(activeMonth)} Income
          </span>
          <p className="text-xl font-bold text-emerald-700 tabular-nums mt-1">
            {formatCurrency(metrics.monthIncome, currency)}
          </p>
          <p className="text-xs text-slate-500 mt-1 tabular-nums">
            Net savings {formatCurrency(metrics.monthNetSavings, currency)}
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <span className="text-xs font-medium text-slate-500">Monthly Savings Rate</span>
          <p className="text-xl font-bold text-sky-700 tabular-nums mt-1">
            {metrics.monthIncome > 0 ? `${savingsRate.toFixed(1)}%` : '—'}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            {weekly.highestDay
              ? `Peak day: ${formatShortDate(weekly.highestDay.date)}`
              : 'No weekly expenses yet'}
          </p>
        </div>
      </div>

      {/* Weekly & Income vs Expense Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900">Weekly Expense Summary</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Daily spending over the last 7 days
            </p>
          </div>
          <DailyBarChart points={weekly.points} currency={currency} />
        </section>

        <section className="bg-white border border-slate-200 rounded-xl p-6">
          <div className="mb-2">
            <h2 className="text-base font-semibold text-slate-900">Income vs. Expense Trend</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              6-month comparison ending {getMonthLabel(activeMonth)}
            </p>
          </div>
          <IncomeExpenseChart series={monthlySeries} currency={currency} />
        </section>
      </div>

      {/* Category Breakdown */}
      <section className="bg-white border border-slate-200 rounded-xl p-6">
        <div className="mb-5">
          <h2 className="text-base font-semibold text-slate-900">
            Category-Wise Expense Breakdown ({getMonthLabel(activeMonth)})
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Distribution across all recorded expense categories
          </p>
        </div>
        <CategoryDonutChart items={categoryBreakdown} currency={currency} />
      </section>

      {/* Monthly Spending History Table */}
      <section className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">Spending History by Month</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/70 border-b border-slate-200 text-xs font-semibold text-slate-600">
                <th className="py-3 px-6">Month</th>
                <th className="py-3 px-4 text-right">Income</th>
                <th className="py-3 px-4 text-right">Expenses</th>
                <th className="py-3 px-6 text-right">Net Savings</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {[...monthlySeries].reverse().map((row) => (
                <tr key={row.monthISO} className="hover:bg-slate-50/60">
                  <td className="py-3 px-6 font-medium text-slate-900">
                    {getMonthLabel(row.monthISO)}
                  </td>
                  <td className="py-3 px-4 text-right text-emerald-700 font-medium tabular-nums">
                    {formatCurrency(row.income, currency)}
                  </td>
                  <td className="py-3 px-4 text-right text-slate-900 font-medium tabular-nums">
                    {formatCurrency(row.expense, currency)}
                  </td>
                  <td
                    className={`py-3 px-6 text-right font-semibold tabular-nums ${
                      row.savings >= 0 ? 'text-sky-700' : 'text-red-600'
                    }`}
                  >
                    {formatCurrency(row.savings, currency)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
