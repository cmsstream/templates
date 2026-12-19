import type { MyWords } from "./words";

/** 12 min, or 1 h 05 for a long video. */
export function lengthText(minutes: number | null, w: Pick<MyWords, "min" | "hourShort">): string {
  if (!minutes) return "";
  if (minutes < 60) return `${minutes} ${w.min}`;
  return `${Math.floor(minutes / 60)} ${w.hourShort} ${String(minutes % 60).padStart(2, "0")}`;
}

/** The score of the catalog (0 to 100) as a percent, or "" when the catalog has none. */
export const percentText = (score: number | null, language: string) =>
  score === null ? "" : new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 0 }).format(score / 100);

export function dateText(date: string, language: string) {
  const d = new Date(date);
  return date && !Number.isNaN(d.getTime())
    ? new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(d) : "";
}

export const countText = (n: number, language: string) => new Intl.NumberFormat(language).format(n);
