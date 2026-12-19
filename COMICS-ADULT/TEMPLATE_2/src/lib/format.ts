// Dates and numbers use Intl with the language of the website.
export function formatDate(iso: string, language: string) {
  const date = new Date(/^\d{4}-\d{2}-\d{2}/.test(iso) ? `${iso.slice(0, 10)}T00:00:00Z` : iso);
  if (!iso || Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(language, { year: "numeric", month: "short", day: "numeric", timeZone: "UTC" }).format(date);
  } catch {
    return iso.slice(0, 10);
  }
}

export function formatNumber(value: number, language: string) {
  try {
    return new Intl.NumberFormat(language).format(value);
  } catch {
    return String(value);
  }
}
