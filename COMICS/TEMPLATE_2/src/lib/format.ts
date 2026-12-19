import { fill, type MyWords } from "@/lib/words";

/** A date of the catalog (YYYY-MM-DD) in the language of the site. */
export function dateText(language: string, iso: string) {
  if (!iso) return "";
  const date = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return "";
  try {
    return new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(date);
  } catch {
    return iso.slice(0, 10);
  }
}

export const numberText = (language: string, n: number) => {
  try {
    return new Intl.NumberFormat(language).format(n);
  } catch {
    return String(n);
  }
};

/** "12 issues" / "1 issue". Empty when the catalog has no count. */
export const issuesText = (w: MyWords, language: string, count: number | null) =>
  count === null || count <= 0 ? "" : count === 1 ? w.issueOne : fill(w.issuesN, { n: numberText(language, count) });

export const initial = (name: string) => (name.trim()[0] ?? "?").toUpperCase();

/** A search address: only the parameters that have a value. */
export function address(path: string, params: Record<string, string | number | undefined | null>) {
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== "") search.set(k, String(v));
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}
