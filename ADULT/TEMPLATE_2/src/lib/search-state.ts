// All the state of a search is in the address. This file reads it and writes it back (no client code needed).
import type { Facets, Query } from "@/catalog/types";

export type SearchState = {
  q: string; sort: string; year: number | null; tags: string[]; channel: string; performer: string; page: number;
};
type Raw = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const ID = /^[\w-]{1,40}$/;

export function readState(raw: Raw, sorts: string[] = []): SearchState {
  const year = Number(first(raw.year));
  const tags = ([] as string[]).concat(raw.tag ?? []).filter((id) => ID.test(id)).slice(0, 6);
  const sort = first(raw.sort);
  return {
    q: first(raw.q).trim().slice(0, 120),
    sort: sorts.includes(sort) ? sort : "",
    year: Number.isInteger(year) && year > 1950 && year < 2100 ? year : null,
    tags: [...new Set(tags)],
    channel: /^\d{1,12}$/.test(first(raw.channel)) ? first(raw.channel) : "",
    performer: /^\d{1,12}$/.test(first(raw.performer)) ? first(raw.performer) : "",
    page: Math.min(500, Math.max(1, Math.floor(Number(first(raw.page))) || 1)),
  };
}

export const emptyState: SearchState = { q: "", sort: "", year: null, tags: [], channel: "", performer: "", page: 1 };

export function toQuery(s: SearchState, fixed: Partial<Query> = {}): Query {
  return {
    q: s.q || undefined, sort: s.sort || undefined, year: s.year ?? undefined, tags: s.tags.length ? s.tags : undefined,
    maker: s.channel || undefined, person: s.performer || undefined, page: s.page, perPage: 24, ...fixed,
  };
}

/** The address for a state. `base` is the page: /search, /channel/12, /performer/5 or /. Changing a filter goes back to page 1. */
export function hrefOf(base: string, s: Partial<SearchState>): string {
  const p = new URLSearchParams();
  if (s.q) p.set("q", s.q);
  for (const tag of s.tags ?? []) p.append("tag", tag);
  if (s.channel && base === "/search") p.set("channel", s.channel);
  if (s.performer && base === "/search") p.set("performer", s.performer);
  if (s.year) p.set("year", String(s.year));
  if (s.sort) p.set("sort", s.sort);
  if (s.page && s.page > 1) p.set("page", String(s.page));
  const text = p.toString();
  return text ? `${base}?${text}` : base;
}

/** Map of tag name (lower case) to tag ID, to link the plain tag names of a title. */
export const tagIds = (facets: Facets | null) => new Map((facets?.tags ?? []).map((t) => [t.name.toLowerCase(), t.id]));

export const tagHref = (ids: Map<string, string>, name: string) =>
  ids.has(name.toLowerCase()) ? `/search?tag=${ids.get(name.toLowerCase())}` : `/search?q=${encodeURIComponent(name)}`;
