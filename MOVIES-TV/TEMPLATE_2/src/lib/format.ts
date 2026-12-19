import type { MyWords } from "./words";

/** The name of a country in the language of the site. */
export function countryName(code: string, language: string): string {
  try {
    return new Intl.DisplayNames([language], { type: "region" }).of(code.toUpperCase()) ?? code;
  } catch {
    return code;
  }
}

export const minutesText = (m: number | null, w: MyWords) => (m ? `${m} ${w.min}` : "");
export const decadeText = (year: number, w: MyWords) => w.decadeFmt.replace("{d}", String(year));
export const decades = () => Array.from({ length: 11 }, (_, i) => 2020 - i * 10); // 2020 down to 1920
export const number = (n: number, language: string) => new Intl.NumberFormat(language).format(n);
export const day = (date: string, language: string) => {
  const d = new Date(date);
  return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(d);
};
/** One number for each day (UTC): the same for all visitors during that day. */
export const dayNumber = () => Math.floor(Date.now() / 86_400_000);
/** 0-100 score as a plain number with one decimal: 78 becomes 7.8. */
export const scoreText = (score: number | null) => (score === null ? "" : (score / 10).toFixed(1));
/** A line of facts: only the parts that exist. */
export const line = (parts: (string | number | null | undefined | false)[]) => parts.filter(Boolean).join(" · ");
