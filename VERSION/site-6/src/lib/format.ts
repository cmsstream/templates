// Numbers, lengths and names of countries in the language of the website (Intl, no words in the code).
const units = (language: string, unit: "hour" | "minute") =>
  new Intl.NumberFormat(language, { style: "unit", unit, unitDisplay: "narrow" });

/** 95 -> "1h 35m" (in the language of the site). null or 0 -> "". */
export function duration(minutes: number | null | undefined, language: string) {
  if (!minutes || minutes < 1) return "";
  const hours = Math.floor(minutes / 60);
  const rest = Math.round(minutes % 60);
  return [hours ? units(language, "hour").format(hours) : "", rest || !hours ? units(language, "minute").format(rest) : ""].filter(Boolean).join(" ");
}

export function countryName(code: string, language: string) {
  try {
    return new Intl.DisplayNames(language, { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
}

export function dateText(date: string, language: string) {
  const time = Date.parse(date);
  return Number.isNaN(time) ? "" : new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(time);
}

export const percent = (value: number, language: string) => new Intl.NumberFormat(language, { style: "percent", maximumFractionDigits: 0 }).format(value / 100);
