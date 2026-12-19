import type { MyWords } from "./words";

/** An address with search parameters; empty values are left out. */
export function href(base: string, params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") search.set(k, String(v));
  const text = search.toString();
  return text ? `${base}?${text}` : base;
}

const date = (iso: string) => {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** A short date in the language of the website, or "". */
export function fmtDate(language: string, iso: string) {
  const d = iso ? date(iso) : null;
  return d ? new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(d) : "";
}

/** "March 2024" for the month of a date, or "". */
export function fmtMonth(language: string, iso: string) {
  const d = iso ? date(iso) : null;
  return d ? new Intl.DateTimeFormat(language, { month: "long", year: "numeric", timeZone: "UTC" }).format(d) : "";
}

export const fmtNumber = (language: string, n: number) => new Intl.NumberFormat(language).format(n);

const SORT_KEYS: Record<string, keyof MyWords> = {
  updated: "sortUpdated", newest: "sortNewest", az: "sortAZ", za: "sortZA", oldest: "sortOldest",
};
export const sortLabel = (w: MyWords, key: string) => (SORT_KEYS[key] ? (w[SORT_KEYS[key]] as string) : key);

/** The number of an issue for a title: "#12". */
export const issueNumber = (n: string) => (n ? `#${n}` : "");
