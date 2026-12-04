import { median } from './analysis.js';

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD',
  minimumFractionDigits: 0, maximumFractionDigits: 2 });
const currencyWithCents = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const numeric = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
export const money = value => (Number.isInteger(value) ? currency : currencyWithCents).format(value);
export const number = value => numeric.format(value);
export const optional = (value, format, unit = '') => Number.isFinite(value) ? `${format(value)}${unit}` : '—';

export function summary(rows) {
  return {
    count: rows.length,
    price: median(rows.map(row => row.price)),
    days: median(rows.map(row => row.days).filter(Number.isFinite)),
    miles: median(rows.map(row => row.miles).filter(Number.isFinite))
  };
}
