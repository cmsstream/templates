// The state of the browse pages lives in the address: this file reads it and writes it back.
import type { Query } from "@/catalog/types";

export type SP = Record<string, string | string[] | undefined>;
export type Kind = "videos" | "channels" | "performers";
export type Browse = {
  q: string; type: Kind; tags: string[]; channel: string; performer: string; year: number | null; sort: string; page: number;
};

export const SORTS = ["newest", "added", "updated", "longest", "shortest", "oldest", "relevant"];
export const PER_PAGE = 24;

const one = (value: string | string[] | undefined) => (Array.isArray(value) ? value[0] : value) ?? "";
const many = (value: string | string[] | undefined) => (Array.isArray(value) ? value : value ? [value] : []);
const id = (value: string) => (/^\d{1,12}$/.test(value) ? value : "");

export function parseBrowse(sp: SP, sorts: string[] = SORTS): Browse {
  const type = one(sp.type);
  const year = Number(one(sp.year));
  const sort = one(sp.sort);
  return {
    q: one(sp.q).trim().slice(0, 100),
    type: type === "channels" || type === "performers" ? type : "videos",
    tags: [...new Set(many(sp.tag).map(id).filter(Boolean))].slice(0, 12),
    channel: id(one(sp.channel)), performer: id(one(sp.performer)),
    year: Number.isInteger(year) && year >= 1900 && year <= 2100 ? year : null,
    sort: sorts.includes(sort) ? sort : "",
    page: Math.min(2000, Math.max(1, Math.trunc(Number(one(sp.page))) || 1)),
  };
}

export const toQuery = (b: Browse): Query => ({
  q: b.q || undefined, tags: b.tags.length ? b.tags : undefined, maker: b.channel || undefined, person: b.performer || undefined,
  year: b.year ?? undefined, sort: b.sort || undefined, page: b.page,
});

type Value = string | number | string[] | null | undefined;

/** An address with search parameters. Empty values are left out. */
export function href(base: string, params: Record<string, Value>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (Array.isArray(value)) value.forEach((v) => search.append(key, v));
    else if (value !== null && value !== undefined && value !== "") search.set(key, String(value));
  }
  const text = search.toString();
  return text ? `${base}?${text}` : base;
}

/** The parameters of a browse state, with some changes. */
export const withBrowse = (b: Browse, patch: Record<string, Value> = {}) => ({
  q: b.q, type: b.type === "videos" ? "" : b.type, tag: b.tags, channel: b.channel, performer: b.performer, year: b.year, sort: b.sort,
  page: b.page > 1 ? b.page : "", ...patch,
});
