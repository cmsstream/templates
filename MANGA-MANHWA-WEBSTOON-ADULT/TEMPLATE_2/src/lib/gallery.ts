// Shared helpers of the gallery index: the search state in the address, the display mode, labels, dates.
import type { Facets, Query, Title } from "@/catalog/types";
import type { MyWords } from "./words";

export type Raw = Record<string, string | string[] | undefined>;
export const VIEWS = ["minimal", "compact", "extended", "thumbnail"] as const;
export type View = (typeof VIEWS)[number];
export const VIEW_COOKIE = "eh-view";
export const PER_PAGE = 25;

/** The cleaned parameters of the address (without page and display mode). Only strings, so they are easy to link. */
export type State = Record<string, string>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const list = (v: string | string[] | undefined) =>
  (Array.isArray(v) ? v : [v ?? ""]).flatMap((s) => s.split(",")).map((s) => s.trim()).filter(Boolean).slice(0, 30);
const whole = (v: string, min: number, max: number) => {
  const n = Number.parseInt(v, 10);
  return Number.isFinite(n) && n >= min && n <= max ? String(n) : "";
};

/** Reads the address. Values that the catalog does not offer are dropped: no filter without an effect. */
export function readState(raw: Raw, facets: Facets | null): State {
  const state: State = {};
  const q = first(raw.q).trim().slice(0, 120);
  if (q) state.q = q;
  const kind = first(raw.kind);
  if (!facets || facets.kinds.includes(kind)) if (kind) state.kind = kind;
  const country = first(raw.country);
  if (!facets || facets.countries.includes(country)) if (country) state.country = country;
  const status = first(raw.status);
  if (!facets || facets.statuses.includes(status)) if (status) state.status = status;
  const sort = first(raw.sort);
  if (sort && (!facets || facets.sorts.includes(sort))) state.sort = sort;
  const score = whole(first(raw.minScore), 1, 99);
  if (score) state.minScore = score;
  const year = whole(first(raw.year), 1950, 2100);
  if (year) state.year = year;
  const yearTo = whole(first(raw.yearTo), 1950, 2100);
  if (yearTo) state.yearTo = yearTo;
  const known = (names: Set<string>, values: string[]) => values.filter((v) => !facets || names.has(v));
  const genreNames = new Set(facets?.genres.map((g) => g.id));
  const tagNames = new Set(facets?.tags.map((g) => g.id));
  const genres = known(genreNames, list(raw.genres));
  if (genres.length) state.genres = genres.join(",");
  const tags = known(tagNames, list(raw.tags));
  if (tags.length) state.tags = tags.join(",");
  const notTags = known(tagNames, list(raw.notTags));
  if (notTags.length) state.notTags = notTags.join(",");
  return state;
}

export function toQuery(state: State, page: number, defaults: Query = {}): Query {
  const split = (v?: string) => (v ? v.split(",") : undefined);
  return {
    ...defaults, perPage: PER_PAGE, page,
    q: state.q, kind: state.kind, country: state.country, status: state.status, sort: state.sort ?? defaults.sort,
    minScore: state.minScore ? Number(state.minScore) : undefined, year: state.year ? Number(state.year) : undefined,
    yearTo: state.yearTo ? Number(state.yearTo) : undefined,
    genres: split(state.genres), tags: split(state.tags), notTags: split(state.notTags),
  };
}

export const pageOf = (raw: Raw) => {
  const n = Number.parseInt(first(raw.page), 10);
  return Number.isFinite(n) && n >= 1 && n <= 500 ? n : 1;
};

export const viewOf = (raw: Raw, saved?: string): View => {
  const wanted = first(raw.mode) || saved || "";
  return (VIEWS as readonly string[]).includes(wanted) ? (wanted as View) : "compact";
};

/** An address with the state and some changes. A change to "" removes the parameter. */
export function href(path: string, state: State, extra: Record<string, string | number | undefined> = {}) {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...state, ...extra })) if (v !== undefined && v !== "" && v !== 1) params.set(k, String(v));
  const text = params.toString();
  return text ? `${path}?${text}` : path;
}

export const kindLabel = (t: MyWords, kind: string) =>
  kind === "MANGA" ? t.manga : kind === "ONE_SHOT" ? t.oneShot : kind === "NOVEL" ? t.novel : kind;
export const countryLabel = (t: MyWords, code: string) =>
  ({ JP: t.japan, KR: t.korea, CN: t.china, TW: t.taiwan })[code as "JP"] ?? code;
export const statusLabel = (t: MyWords, status: string) =>
  ({ RELEASING: t.releasing, FINISHED: t.finished, NOT_YET_RELEASED: t.notYet, HIATUS: t.hiatus, CANCELLED: t.cancelled })[
    status as "RELEASING"] ?? status;
export const sortLabel = (t: MyWords, sort: string) =>
  ({ trending: t.sTrending, popular: t.sPopular, score: t.sScore, newest: t.sNewest, oldest: t.sOldest, updated: t.sUpdated,
    favorites: t.sFavorites, az: t.sAz, za: t.sZa })[sort as "az"] ?? sort;
export const viewLabel = (t: MyWords, view: View) =>
  ({ minimal: t.vMinimal, compact: t.vCompact, extended: t.vExtended, thumbnail: t.vThumbnail })[view];

/** The tone (hue shift from the brand color) of each kind and country switch. */
export const TONE: Record<string, number> = {
  MANGA: 0, ONE_SHOT: 55, NOVEL: 110, JP: 160, KR: 215, CN: 265, TW: 315,
};

export const formatDate = (date: string, language: string) => {
  if (!date) return "";
  const parsed = new Date(`${date}T00:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return date;
  try {
    return new Intl.DateTimeFormat(language, { year: "numeric", month: "2-digit", day: "2-digit", timeZone: "UTC" }).format(parsed);
  } catch {
    return date;
  }
};
export const formatNumber = (n: number, language: string) => {
  try {
    return new Intl.NumberFormat(language).format(n);
  } catch {
    return String(n);
  }
};

/** Tag names of a title, grouped by the group of the catalog. The genres come first. */
export function groupTags(title: Pick<Title, "genres" | "tags">, groups: Map<string, string>, genresWord: string, otherWord: string) {
  const out = new Map<string, { name: string; kind: "genres" | "tags" }[]>();
  if (title.genres.length) out.set(genresWord, title.genres.map((name) => ({ name, kind: "genres" as const })));
  for (const name of title.tags) {
    const group = groups.get(name) || otherWord;
    out.set(group, [...(out.get(group) ?? []), { name, kind: "tags" as const }]);
  }
  return [...out.entries()];
}
export const groupMap = (facets: Facets | null) => new Map((facets?.tags ?? []).map((t) => [t.id, t.group]));

const CHARACTER_ROLES = ["MAIN", "SUPPORTING", "BACKGROUND"];
export const authorsOf = (title: Pick<Title, "people">) => title.people.filter((p) => !CHARACTER_ROLES.includes(p.role));
