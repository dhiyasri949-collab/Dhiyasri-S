import { CURRENCIES, CurrencyCode } from '../types/finance';

export function getCurrencyMeta(code: CurrencyCode = 'INR') {
  return CURRENCIES.find((c) => c.code === code) ?? CURRENCIES[0];
}

export function formatCurrency(amount: number, currencyCode: CurrencyCode = 'INR'): string {
  const meta = getCurrencyMeta(currencyCode);
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const hasDecimals = Math.abs(safeAmount % 1) > 0.001;

  return new Intl.NumberFormat(meta.locale, {
    style: 'currency',
    currency: meta.code,
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: 2,
  }).format(safeAmount);
}

export function formatCompactCurrency(amount: number, currencyCode: CurrencyCode = 'INR'): string {
  const meta = getCurrencyMeta(currencyCode);
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safeAmount);
  const sign = safeAmount < 0 ? '-' : '';

  if (currencyCode === 'INR') {
    if (abs >= 10000000) return `${sign}${meta.symbol}${(abs / 10000000).toFixed(1)}Cr`;
    if (abs >= 100000) return `${sign}${meta.symbol}${(abs / 100000).toFixed(1)}L`;
    if (abs >= 1000) return `${sign}${meta.symbol}${(abs / 1000).toFixed(1)}k`;
  } else {
    if (abs >= 1000000) return `${sign}${meta.symbol}${(abs / 1000000).toFixed(1)}M`;
    if (abs >= 1000) return `${sign}${meta.symbol}${(abs / 1000).toFixed(1)}k`;
  }

  return formatCurrency(safeAmount, currencyCode);
}

export function getTodayISO(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getCurrentMonthISO(): string {
  return getTodayISO().slice(0, 7);
}

export function formatShortDate(dateISO: string): string {
  if (!dateISO || dateISO.length !== 10) return dateISO;
  const [y, m, d] = dateISO.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function getMonthLabel(monthISO: string): string {
  const [y, m] = monthISO.split('-').map(Number);
  if (!y || !m) return monthISO;
  const date = new Date(y, m - 1, 1);
  return date.toLocaleDateString('en-IN', {
    month: 'long',
    year: 'numeric',
  });
}

export function getShortMonthLabel(monthISO: string): string {
  const [y, m] = monthISO.split('-').map(Number);
  if (!y || !m) return monthISO;
  const date = new Date(y, m - 1, 1);
  return date.toLocaleDateString('en-IN', {
    month: 'short',
    year: '2-digit',
  });
}

export function getPreviousMonthISO(monthISO: string): string {
  const [y, m] = monthISO.split('-').map(Number);
  const date = new Date(y, m - 2, 1);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
}

export function getLastNMonths(count: number, anchorMonth: string = getCurrentMonthISO()): string[] {
  const [y, m] = anchorMonth.split('-').map(Number);
  const result: string[] = [];
  for (let i = count - 1; i >= 0; i--) {
    const d = new Date(y, m - 1 - i, 1);
    result.push(`${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`);
  }
  return result;
}
