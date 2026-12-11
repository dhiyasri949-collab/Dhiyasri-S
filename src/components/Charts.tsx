import React, { useState } from 'react';
import { CategoryBreakdownItem, DailySpendPoint, MonthlySeriesPoint } from '../lib/analytics';
import { formatCompactCurrency, formatCurrency } from '../lib/formatters';
import { CurrencyCode } from '../types/finance';

interface DonutChartProps {
  items: CategoryBreakdownItem[];
  currency: CurrencyCode;
  emptyLabel?: string;
}

export function CategoryDonutChart({
  items,
  currency,
  emptyLabel = 'No expense entries recorded for this period yet.',
}: DonutChartProps) {
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const total = items.reduce((sum, item) => sum + item.amount, 0);

  if (items.length === 0 || total <= 0) {
    return (
      <div className="py-12 text-center text-sm text-slate-500">
        {emptyLabel}
      </div>
    );
  }

  const size = 200;
  const strokeWidth = 28;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  let cumulativeOffset = 0;
  const slices = items.map((item) => {
    const fraction = item.amount / total;
    const length = fraction * circumference;
    const offset = cumulativeOffset;
    cumulativeOffset += length;
    return {
      ...item,
      length,
      offset,
    };
  });

  const activeSlice = hoveredCategory
    ? slices.find((s) => s.category === hoveredCategory) ?? null
    : null;

  return (
    <div className="flex flex-col sm:flex-row items-center gap-6">
      <div className="relative w-[200px] h-[200px] shrink-0">
        <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#f1f5f9"
            strokeWidth={strokeWidth}
          />
          {slices.map((slice) => {
            const isHovered = hoveredCategory === slice.category;
            return (
              <circle
                key={slice.category}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={slice.color}
                strokeWidth={isHovered ? strokeWidth + 4 : strokeWidth}
                strokeDasharray={`${Math.max(0, slice.length - 1.5)} ${circumference}`}
                strokeDashoffset={-slice.offset}
                className="transition-all duration-150 cursor-pointer"
                onMouseEnter={() => setHoveredCategory(slice.category)}
                onMouseLeave={() => setHoveredCategory(null)}
              />
            );
          })}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 pointer-events-none">
          <span className="text-xs font-medium text-slate-500 truncate max-w-full">
            {activeSlice ? activeSlice.category : 'Total Spent'}
          </span>
          <span className="text-base font-bold text-slate-900 tabular-nums mt-0.5">
            {formatCompactCurrency(activeSlice ? activeSlice.amount : total, currency)}
          </span>
          {activeSlice && (
            <span className="text-xs text-sky-700 font-medium tabular-nums">
              {activeSlice.percentage.toFixed(1)}%
            </span>
          )}
        </div>
      </div>

      <div className="flex-1 w-full divide-y divide-slate-100">
        {items.map((item) => {
          const isHovered = hoveredCategory === item.category;
          return (
            <div
              key={item.category}
              onMouseEnter={() => setHoveredCategory(item.category)}
              onMouseLeave={() => setHoveredCategory(null)}
              className={`flex items-center justify-between py-2 px-2 rounded-lg transition-colors cursor-default ${
                isHovered ? 'bg-sky-50/70' : ''
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className="w-2.5 h-2.5 rounded-sm shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-sm font-medium text-slate-800 truncate">
                  {item.category}
                </span>
                <span className="text-xs text-slate-400 tabular-nums">
                  {item.count} {item.count === 1 ? 'entry' : 'entries'}
                </span>
              </div>
              <div className="flex items-center gap-3 shrink-0 ml-3">
                <span className="text-sm font-semibold text-slate-900 tabular-nums">
                  {formatCurrency(item.amount, currency)}
                </span>
                <span className="text-xs text-slate-500 tabular-nums w-11 text-right">
                  {item.percentage.toFixed(0)}%
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface DailyBarChartProps {
  points: DailySpendPoint[];
  currency: CurrencyCode;
}

export function DailyBarChart({ points, currency }: DailyBarChartProps) {
  const [activeIdx, setActiveIdx] = useState<number | null>(null);
  const maxVal = Math.max(...points.map((p) => p.amount), 100);

  return (
    <div className="w-full">
      <div className="h-48 flex items-end justify-between gap-2 sm:gap-3 pt-6 pb-2 border-b border-slate-200">
        {points.map((pt, idx) => {
          const heightPct = Math.max(pt.amount > 0 ? 6 : 2, (pt.amount / maxVal) * 100);
          const isHovered = activeIdx === idx;
          return (
            <div
              key={pt.date}
              onMouseEnter={() => setActiveIdx(idx)}
              onMouseLeave={() => setActiveIdx(null)}
              className="flex-1 flex flex-col items-center justify-end h-full group relative"
            >
              {isHovered && (
                <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-2 py-1 rounded whitespace-nowrap tabular-nums z-10 pointer-events-none">
                  {formatCurrency(pt.amount, currency)}
                </div>
              )}
              <div className="w-full max-w-[38px] flex-1 flex items-end">
                <div
                  className={`w-full rounded-t-md transition-colors duration-150 ${
                    pt.amount > 0
                      ? isHovered
                        ? 'bg-sky-500'
                        : 'bg-[#0f294a]'
                      : 'bg-slate-200'
                  }`}
                  style={{ height: `${heightPct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>
      <div className="flex items-center justify-between gap-2 sm:gap-3 pt-2">
        {points.map((pt) => (
          <div key={pt.date} className="flex-1 text-center text-xs text-slate-500 truncate">
            {pt.label}
          </div>
        ))}
      </div>
    </div>
  );
}

interface IncomeExpenseChartProps {
  series: MonthlySeriesPoint[];
  currency: CurrencyCode;
}

export function IncomeExpenseChart({ series, currency }: IncomeExpenseChartProps) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const maxVal = Math.max(
    ...series.flatMap((s) => [s.income, s.expense]),
    1000
  );

  return (
    <div className="w-full">
      <div className="flex items-center justify-end gap-5 mb-4 text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-sky-500 inline-block" />
          Income
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="w-3 h-3 rounded-sm bg-[#0f294a] inline-block" />
          Expenses
        </span>
      </div>

      <div className="h-56 flex items-end justify-between gap-2 sm:gap-4 pt-8 pb-2 border-b border-slate-200">
        {series.map((item, idx) => {
          const incomePct = Math.max(item.income > 0 ? 5 : 2, (item.income / maxVal) * 100);
          const expensePct = Math.max(item.expense > 0 ? 5 : 2, (item.expense / maxVal) * 100);
          const isHovered = hoveredIdx === idx;

          return (
            <div
              key={item.monthISO}
              onMouseEnter={() => setHoveredIdx(idx)}
              onMouseLeave={() => setHoveredIdx(null)}
              className="flex-1 h-full flex items-end justify-center gap-1 sm:gap-1.5 relative"
            >
              {isHovered && (
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-900 text-white text-xs px-2.5 py-1.5 rounded whitespace-nowrap tabular-nums z-10 pointer-events-none shadow-sm">
                  In: {formatCompactCurrency(item.income, currency)} · Out:{' '}
                  {formatCompactCurrency(item.expense, currency)}
                </div>
              )}
              <div
                className={`w-3.5 sm:w-5 rounded-t-md transition-colors ${
                  item.income > 0 ? 'bg-sky-500' : 'bg-slate-200'
                }`}
                style={{ height: `${incomePct}%` }}
                title={`Income: ${formatCurrency(item.income, currency)}`}
              />
              <div
                className={`w-3.5 sm:w-5 rounded-t-md transition-colors ${
                  item.expense > 0 ? 'bg-[#0f294a]' : 'bg-slate-200'
                }`}
                style={{ height: `${expensePct}%` }}
                title={`Expense: ${formatCurrency(item.expense, currency)}`}
              />
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between gap-2 sm:gap-4 pt-2">
        {series.map((item) => (
          <div key={item.monthISO} className="flex-1 text-center text-xs text-slate-500 truncate">
            {item.label}
          </div>
        ))}
      </div>
    </div>
  );
}
