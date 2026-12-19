// Small helpers for the pages: texts of enum values, links, numbers and dates. No server-only code: client components use it too.
import type { Title, Unit } from "@/catalog/types";
import type { MyWords } from "./words";

const CAST = new Set(["MAIN", "SUPPORTING", "BACKGROUND"]);

/** The people who made the series (staff), not the characters. */
export const authorsOf = (title: Pick<Title, "people">) => title.people.filter((p) => !CAST.has(p.role)).map((p) => p.name);
export const authorLine = (title: Pick<Title, "people">) => [...new Set(authorsOf(title))].slice(0, 2).join(" / ");

export function statusWord(w: MyWords, status: string) {
  const map: Record<string, string> = {
    RELEASING: w.ongoing, FINISHED: w.completed, HIATUS: w.hiatus, NOT_YET_RELEASED: w.upcoming, CANCELLED: w.cancelled,
  };
  return map[status] ?? "";
}
export function countryWord(w: MyWords, country: string) {
  const map: Record<string, string> = { JP: w.japan, KR: w.korea, CN: w.china, TW: w.taiwan };
  return map[country] ?? country;
}
export function kindWord(w: MyWords, kind: string) {
  const map: Record<string, string> = { MANGA: w.kindManga, ONE_SHOT: w.kindOneShot, NOVEL: w.kindNovel };
  return map[kind] ?? kind;
}
export function sortWord(w: MyWords, sort: string) {
  const map: Record<string, string> = {
    popular: w.sortPopular, trending: w.sortTrending, updated: w.sortUpdated, score: w.sortScore, newest: w.sortNewest,
    oldest: w.sortOldest, favorites: w.sortFavorites, az: w.sortAz, za: w.sortZa,
  };
  return map[sort] ?? sort;
}

/** A small colored word: the color of the cover, mixed with the text color so that it stays readable. */
export const accent = (color: string) => (color ? `color-mix(in srgb, ${color} 55%, var(--kit-text))` : "var(--kit-muted)");
/** A flat panel color: the color of the cover mixed with the surface. */
export const flat = (color: string, percent = 38) =>
  `color-mix(in srgb, ${color || "var(--brand)"} ${percent}%, var(--kit-surface))`;

export type Params = Record<string, string | number | string[] | null | undefined>;
/** A link with search parameters. Empty values are left out. */
export function href(path: string, params: Params = {}) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) value.forEach((v) => v && search.append(key, v));
    else if (value !== null && value !== undefined && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}

export const compact = (language: string, n: number) =>
  new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 1 }).format(n);
export function dateText(language: string, date: string) {
  const d = new Date(`${date.slice(0, 10)}T00:00:00Z`);
  return Number.isNaN(d.getTime()) ? "" : new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(d);
}

/** Episodes from the newest to the oldest. The catalog numbers can be decimal ("12.5") or not numbers at all. */
export function sortUnits(units: Unit[], newestFirst: boolean) {
  const value = (u: Unit, i: number) => (Number.isFinite(parseFloat(u.number)) ? parseFloat(u.number) : i);
  const list = units.map((u, i) => ({ u, k: value(u, i) })).sort((a, b) => a.k - b.k).map((x) => x.u);
  return newestFirst ? list.reverse() : list;
}
export const unitName = (w: MyWords, unit: Unit) => unit.name || w.episodeN.replace("{n}", unit.number);
export const unitPath = (titleId: string, unit: Pick<Unit, "id">) => `/title/${titleId}/${encodeURIComponent(unit.id)}`;
