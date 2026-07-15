export function formatNumber(value, digits = 0) {
  if (value === null || value === undefined || value === '' || value === '-') return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return new Intl.NumberFormat('ar-EG', {
    maximumFractionDigits: digits,
    minimumFractionDigits: 0
  }).format(num);
}

export function formatCurrency(value) {
  if (value === null || value === undefined || value === '' || value === '-') return '—';
  const num = Number(value);
  if (Number.isNaN(num)) return String(value);
  return new Intl.NumberFormat('ar-EG', {
    style: 'currency',
    currency: 'SAR',
    maximumFractionDigits: 2
  }).format(num);
}

export function formatDate(value) {
  if (!value || value === '-') return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat('ar-EG', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }).format(date);
}

export function cleanText(value) {
  if (value === null || value === undefined || value === '') return '—';
  return String(value).replace('_x000D_\n', '').trim() || '—';
}
