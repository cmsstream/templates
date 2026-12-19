// Small helpers for dates, countries and links. Dates and names use Intl with the language of the site.
import type { MyWords } from "./words";

export function countryName(code: string, language: string): string {
  if (!/^[A-Z]{2}$/.test(code)) return code;
  try {
    return new Intl.DisplayNames([language], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

/** "2020-05-03" (or "2020-01-01") as a date of the language. A date that is not valid gives "". */
export function dateText(date: string, language: string): string {
  const day = new Date(`${date}T00:00:00Z`);
  if (!date || Number.isNaN(day.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(day);
  } catch {
    return date;
  }
}

export const numberText = (n: number, language: string) => {
  try {
    return new Intl.NumberFormat(language).format(n);
  } catch {
    return String(n);
  }
};

const STATUS_KEY = {
  RELEASING: "stReleasing", FINISHED: "stFinished", NOT_YET_RELEASED: "stUpcoming", HIATUS: "stHiatus", CANCELLED: "stCancelled",
} as const;
export const statusText = (status: string, w: MyWords) => (status in STATUS_KEY ? w[STATUS_KEY[status as keyof typeof STATUS_KEY]] : "");

/** The address of a search with one query text. */
export const searchHref = (q: string, page = 1) => {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (page > 1) params.set("page", String(page));
  const text = params.toString();
  return text ? `/search?${text}` : "/search";
};

/** A value of the catalog as a part of the search language (quotes only when needed). */
export const part = (key: string, value: string, negated = false) =>
  `${negated ? "-" : ""}${key}:${/\s/.test(value) ? `"${value.replace(/"/g, "")}"` : value}`;

const CHARACTER_ROLES = new Set(["MAIN", "SUPPORTING", "BACKGROUND"]);
/** The people of a title that are authors (the catalog mixes them with characters). */
export const authorsOf = <T extends { role: string }>(people: T[]) => people.filter((p) => !CHARACTER_ROLES.has(p.role));
