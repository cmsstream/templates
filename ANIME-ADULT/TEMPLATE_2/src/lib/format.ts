// Small formatting helpers. Dates and numbers use Intl with the language of the website.
const intlLocale = (language: string) => (language === "nb" ? "nb-NO" : language);

/** The score of the catalog (0 to 100) as a number out of 10, or "" when the catalog has none. */
export const scoreText = (score: number | null) => (score == null ? "" : (score / 10).toFixed(1));

export const numberText = (value: number, language: string) => new Intl.NumberFormat(intlLocale(language)).format(value);

/** "YYYY-MM" of a catalog date, or "" when there is no date. */
export const monthKey = (date: string) => (/^\d{4}-\d{2}/.test(date) ? date.slice(0, 7) : "");

/** A month and a year, written in the language. */
export function monthLabel(date: string, language: string, style: "long" | "short" = "long") {
  const key = monthKey(date);
  if (!key) return "";
  return new Intl.DateTimeFormat(intlLocale(language), { month: style, year: "numeric", timeZone: "UTC" }).format(new Date(`${key}-01T00:00:00Z`));
}

/** The first letter of a title for the A to Z index: A to Z, or "#" for everything else. */
export function letterOf(name: string) {
  const first = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").trim().charAt(0).toUpperCase();
  return /[A-Z]/.test(first) ? first : "#";
}
