// Dates, numbers and durations with the language of the website. Nothing is written by hand.
export const count = (n: number, language: string) => new Intl.NumberFormat(language).format(n);

/** "12 min" in the language of the site. null: the catalog has no duration. */
export const minutesText = (minutes: number | null, language: string) =>
  minutes ? new Intl.NumberFormat(language, { style: "unit", unit: "minute", unitDisplay: "short" }).format(minutes) : "";

/** A date YYYY-MM-DD (UTC, so that the day does not move). */
export function dayText(date: string, language: string) {
  const value = date ? new Date(date) : null;
  if (!value || Number.isNaN(value.getTime())) return "";
  return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(value);
}

/** The letter of the index: A-Z, or # for digits and other scripts. */
export const letterOf = (name: string) => {
  const first = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : "#";
};

export const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

/** n items spread over the whole list (not only the first letters). */
export const spread = <T,>(list: T[], n: number): T[] => {
  if (list.length <= n) return list;
  const step = list.length / n;
  return Array.from({ length: n }, (_, i) => list[Math.floor(i * step)]);
};
