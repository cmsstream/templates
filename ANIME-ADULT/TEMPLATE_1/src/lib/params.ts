// The filters live in the address. This reads them (only values that the catalog knows) and writes them back.
import type { Facets, Query } from "@/catalog/types";

export type RawParams = Record<string, string | string[] | undefined>;

const many = (value: string | string[] | undefined) => (Array.isArray(value) ? value : value ? [value] : []).filter(Boolean);
const one = (value: string | string[] | undefined) => many(value)[0] ?? "";
const whole = (value: string, min: number, max: number) => {
  const n = Number(value);
  return Number.isInteger(n) && n >= min && n <= max ? n : undefined;
};

export function parseFilters(raw: RawParams, facets: Facets | null): Query {
  const only = (list: string[], allowed?: Set<string>) => [...new Set(list)].filter((v) => !allowed || allowed.has(v)).slice(0, 40);
  const tagSet = facets && new Set(facets.tags.map((t) => t.id));
  const genreSet = facets && new Set(facets.genres.map((g) => g.id));
  const kind = one(raw.kind), status = one(raw.status), sort = one(raw.sort);
  return {
    q: one(raw.q).trim().slice(0, 100) || undefined,
    tags: only(many(raw.tags), tagSet ?? undefined), notTags: only(many(raw.notTags), tagSet ?? undefined),
    genres: only(many(raw.genres), genreSet ?? undefined), notGenres: only(many(raw.notGenres), genreSet ?? undefined),
    kind: facets?.kinds.includes(kind) ? kind : undefined,
    status: facets?.statuses.includes(status) ? status : undefined,
    sort: facets?.sorts.includes(sort) ? sort : undefined,
    year: whole(one(raw.year), 1950, 2100), yearTo: whole(one(raw.yearTo), 1950, 2100),
    minScore: whole(one(raw.minScore), 1, 100),
    page: whole(one(raw.page), 1, 200),
  };
}

/** The address of a filter state. `change` replaces values of `query`. */
export function hrefOf(base: string, query: Query, change: Partial<Query> = {}) {
  const all: Query = { ...query, ...change };
  const out = new URLSearchParams();
  for (const [key, value] of Object.entries(all)) {
    if (value === undefined || value === "" || (Array.isArray(value) && !value.length)) continue;
    if (Array.isArray(value)) value.forEach((v) => out.append(key, v));
    else out.set(key, String(value));
  }
  const text = out.toString();
  return text ? `${base}?${text}` : base;
}

/** Number of tag and genre choices (the counter of the dialog). */
export const chosenCount = (q: Query) =>
  (q.tags?.length ?? 0) + (q.notTags?.length ?? 0) + (q.genres?.length ?? 0) + (q.notGenres?.length ?? 0);
