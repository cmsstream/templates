// The state of the search lives in the address. This file reads it and writes it back.
import type { Facets, Query } from "@/catalog/types";

export type Params = Record<string, string | string[] | undefined>;
export type View = "list" | "compact" | "grid";
export const VIEWS: View[] = ["list", "compact", "grid"];

export type SearchState = {
  q: string; genres: string[]; notGenres: string[]; tags: string[]; notTags: string[]; kind: string; status: string;
  country: string; year: string; yearTo: string; minScore: string; sort: string; page: number; view: View;
};

const many = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const first = (v: string | string[] | undefined) => many(v)[0] ?? "";
const list = (v: string | string[] | undefined) => [...new Set(many(v).map((s) => s.slice(0, 60)).filter(Boolean))].slice(0, 40);
const year = (v: string) => (/^\d{4}$/.test(v) ? v : "");
const inList = (value: string, allowed: string[]) => (allowed.includes(value) ? value : "");

export function readState(p: Params, facets: Facets | null): SearchState {
  const sort = first(p.sort);
  const score = Number(first(p.minScore));
  const view = first(p.view) as View;
  return {
    q: first(p.q).slice(0, 100).trim(), genres: list(p.genres), notGenres: list(p.notGenres), tags: list(p.tags), notTags: list(p.notTags),
    kind: facets ? inList(first(p.kind), facets.kinds) : "", status: facets ? inList(first(p.status), facets.statuses) : "",
    country: facets ? inList(first(p.country), facets.countries) : "", year: year(first(p.year)), yearTo: year(first(p.yearTo)),
    minScore: score > 0 && score <= 100 ? String(Math.round(score)) : "", sort: facets ? inList(sort, facets.sorts) : "",
    page: Math.min(200, Math.max(1, Number(first(p.page)) || 1)), view: VIEWS.includes(view) ? view : "list",
  };
}

export function toQuery(s: SearchState, perPage = 24): Query {
  return {
    q: s.q || undefined, genres: s.genres, notGenres: s.notGenres, tags: s.tags, notTags: s.notTags, kind: s.kind || undefined,
    status: s.status || undefined, country: s.country || undefined, year: s.year ? Number(s.year) : undefined,
    yearTo: s.yearTo ? Number(s.yearTo) : undefined, minScore: s.minScore ? Number(s.minScore) : undefined,
    sort: s.sort || undefined, page: s.page, perPage,
  };
}

/** The address of a search with some changes. Empty values are left out, so addresses stay short. */
export function hrefOf(base: string, s: SearchState, change: Partial<SearchState> = {}) {
  const n = { ...s, ...change };
  const u = new URLSearchParams();
  if (n.q) u.set("q", n.q);
  for (const [key, values] of [["genres", n.genres], ["notGenres", n.notGenres], ["tags", n.tags], ["notTags", n.notTags]] as const) {
    values.forEach((v) => u.append(key, v));
  }
  for (const key of ["kind", "status", "country", "year", "yearTo", "minScore", "sort"] as const) if (n[key]) u.set(key, n[key]);
  if (n.view !== "list") u.set("view", n.view);
  if (n.page > 1) u.set("page", String(n.page));
  const text = u.toString();
  return text ? `${base}?${text}` : base;
}

export const hasFilters = (s: SearchState) =>
  !!(s.genres.length || s.notGenres.length || s.tags.length || s.notTags.length || s.kind || s.status || s.country || s.year || s.yearTo || s.minScore);
