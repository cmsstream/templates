// Small helpers for dates, numbers and addresses. Dates and numbers use Intl with the language of the website.
const DAY = /^\d{4}-\d{2}-\d{2}/;

const asDate = (date: string) => (DAY.test(date) ? new Date(`${date.slice(0, 10)}T00:00:00Z`) : null);

export function dateText(date: string, language: string, long = false): string {
  const d = asDate(date);
  if (!d) return "";
  return new Intl.DateTimeFormat(language, { day: "numeric", month: long ? "long" : "short", year: "numeric", timeZone: "UTC" }).format(d);
}

/** The parts of a date for the calendar blocks. */
export function dayParts(date: string, language: string) {
  const d = asDate(date);
  if (!d) return null;
  const f = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(language, { ...options, timeZone: "UTC" }).format(d);
  return { day: f({ day: "numeric" }), month: f({ month: "long" }), weekday: f({ weekday: "long" }), year: f({ year: "numeric" }) };
}

export const numberText = (n: number, language: string) => new Intl.NumberFormat(language).format(n);

/** An address with search parameters; empty values are left out. */
export function href(path: string, params: Record<string, string | number | null | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}

export const pageOf = (value: string | undefined) => Math.max(1, Math.min(500, Math.floor(Number(value)) || 1));

/** The number of an issue, for sorting: "12", "12.1", "-1" and text like "Annual 1". */
export const issueSort = (number: string) => {
  const found = parseFloat(number.replace(/[^\d.-]/g, ""));
  return Number.isFinite(found) ? found : Number.MAX_SAFE_INTEGER;
};

export const searchOf = (name: string) => href("/search", { q: name });
