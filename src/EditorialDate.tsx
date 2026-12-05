import type {Locale} from './i18n';

function normalizeIsoDate(raw: string): string {
  const trimmed = String(raw || '').trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
  const dmy = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})/);
  if (dmy) return `${dmy[3]}-${dmy[2]}-${dmy[1]}`;
  return '2026-12-04';
}

export function formatEditorialDate(date: string, locale: Locale) {
  const iso = normalizeIsoDate(date);
  const parsed = new Date(`${iso}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : locale, {
    day: '2-digit', month: '2-digit', year: 'numeric', timeZone: 'UTC',
  }).format(parsed);
}

export function ArticleDate({date, locale}: {date: string; locale: Locale}) {
  const iso = normalizeIsoDate(date);
  return <time dateTime={iso}>{formatEditorialDate(iso, locale)}</time>;
}
