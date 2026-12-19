// The state of every list page is in the address. These helpers read it (checked against the facets) and write it back.
import type { Facets, Query } from "@/catalog/types";

export type Params = Record<string, string | string[] | undefined>;

const first = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
const many = (value: string | string[] | undefined) => (Array.isArray(value) ? value : value ? [value] : []);
const whole = (value: string, min: number, max: number) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
};

export const thisYear = () => new Date().getUTCFullYear();
export const FIRST_YEAR = 1980;
/** The "minimum score" choices (the catalog score goes from 0 to 100). */
export const SCORE_STEPS = [50, 55, 60, 65, 70, 75, 80, 85, 90];

export const pageOf = (params: Params) => whole(first(params.page), 1, 500) ?? 1;

/** The form of the search page, as a catalog query. A value that the catalog does not support is dropped. */
export function queryFrom(params: Params, facets: Facets | null): Query {
  const ok = (key: keyof Query) => !facets || facets.supports.includes(key);
  const genreNames = new Set(facets?.genres.map((g) => g.id));
  const tagNames = new Set(facets?.tags.map((g) => g.id));
  const q = first(params.q).trim().slice(0, 100);
  const kind = first(params.kind), status = first(params.status), sort = first(params.sort);
  const genres = many(params.genre).filter((g) => !facets || genreNames.has(g)).slice(0, 12);
  const tags = many(params.tag).filter((g) => !facets || tagNames.has(g)).slice(0, 12);
  const year = whole(first(params.year), 1950, thisYear() + 2);
  const yearTo = whole(first(params.yearTo), 1950, thisYear() + 2);
  const minScore = whole(first(params.minScore), 1, 99);
  return {
    q: q || undefined,
    genres: ok("genres") && genres.length ? genres : undefined,
    tags: ok("tags") && tags.length ? tags : undefined,
    kind: ok("kind") && (!facets || facets.kinds.includes(kind)) && kind ? kind : undefined,
    status: ok("status") && (!facets || facets.statuses.includes(status)) && status ? status : undefined,
    year: ok("year") ? year ?? (yearTo ? 1950 : undefined) : undefined,
    yearTo: ok("yearTo") ? yearTo : undefined,
    minScore: ok("minScore") ? minScore : undefined,
    sort: ok("sort") && (!facets || facets.sorts.includes(sort)) && sort ? sort : undefined,
    page: pageOf(params),
  };
}

/** An address with search parameters. Empty values and lists are left out. */
export function href(path: string, values: Record<string, string | number | string[] | undefined | null>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(values)) {
    if (Array.isArray(value)) value.forEach((item) => search.append(key, item));
    else if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}

/** The parameters of a query, for the links of the pager and the sort bar. */
export const paramsOf = (query: Query) => ({
  q: query.q, genre: query.genres, tag: query.tags, kind: query.kind, status: query.status, year: query.year, yearTo: query.yearTo,
  minScore: query.minScore, sort: query.sort,
});

/** The parameters of an address in the browser, in the same shape as `searchParams` of the server: a repeated key is a list. */
export function paramsFromSearch(search: URLSearchParams): Params {
  const found: Params = {};
  for (const key of new Set(search.keys())) {
    const all = search.getAll(key);
    found[key] = all.length > 1 ? all : all[0];
  }
  return found;
}
