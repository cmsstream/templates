import "@/lib/server-only";
import { CatalogDown, getJson, linkOf } from "./http";
import { blank, plain, type Details, type Facets, type Page, type Query, type Title } from "./types";

// MangaBaka: the normal manga catalog (content_rating safe + suggestive). AniList stays the fallback in index.ts.
const FORMAT = "mangabaka";
type Raw = any;
type Mode = { type: "ANIME" | "MANGA"; adult: boolean };

export type MangabakaRefs = { anilist?: string; mangaUpdates?: string; mal?: string; title: string };
export type MangabakaDetails = Details & { refs: MangabakaRefs };
export const isOn = () => !!linkOf(FORMAT);

const ALLOWED = new Set(["safe", "suggestive"]);
const NEVER = ["loli", "lolicon", "shota", "shotacon"];
const SORTS: Record<string, string> = {
  trending: "trending_7d", popular: "popularity_desc", score: "score_desc", newest: "published_start_date_desc",
  oldest: "published_start_date_asc", updated: "latest",
};
const KINDS: Record<string, string> = { MANGA: "manga", NOVEL: "novel", MANHWA: "manhwa", MANHUA: "manhua", OEL: "oel", OTHER: "other" };
const KIND_BACK: Record<string, string> = { manga: "MANGA", novel: "NOVEL", manhwa: "MANHWA", manhua: "MANHUA", oel: "OEL", other: "OTHER" };
const STATUS: Record<string, string> = {
  releasing: "RELEASING", completed: "FINISHED", hiatus: "HIATUS", cancelled: "CANCELLED", upcoming: "NOT_YET_RELEASED",
};
const STATUS_BACK: Record<string, string> = {
  RELEASING: "releasing", FINISHED: "completed", HIATUS: "hiatus", CANCELLED: "cancelled", NOT_YET_RELEASED: "upcoming",
};
const COUNTRIES: Record<string, string> = { JP: "ja", KR: "ko", CN: "zh", US: "en" };
const COUNTRY_BACK: Record<string, string> = { ja: "JP", ko: "KR", zh: "CN", en: "US" };

async function ask(path: string, params: Record<string, string | string[]> = {}, seconds = 3600): Promise<Raw> {
  const link = linkOf(FORMAT);
  if (!link) throw new CatalogDown("no MangaBaka API link");
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (Array.isArray(value)) {
      for (const item of value) if (item) query.append(name, item);
    } else if (value) {
      query.set(name, value);
    }
  }
  const url = `${link.url}${path}${query.toString() ? `?${query}` : ""}`;
  return getJson<Raw>(url, { headers: { Accept: "application/json" } }, seconds, url);
}

type MbTitle = { title: string; language?: string; is_primary?: boolean };
type MbTag = { name: string; rating: string };
const titlesOf = (m: Raw): MbTitle[] => (Array.isArray(m?.titles) ? m.titles : [])
  .filter((t: Raw) => t && typeof t.title === "string" && t.title.trim())
  .map((t: Raw) => ({ ...t, title: String(t.title) }));
const nameOf = (m: Raw) => {
  const titles = titlesOf(m);
  return (titles.find((t) => String(t.language || "").toLowerCase().startsWith("en"))?.title
    || titles.find((t) => /ja-Latn|romaji/i.test(String(t.language || "")))?.title
    || titles.find((t) => t.is_primary)?.title
    || titles[0]?.title || `Manga ${m?.id ?? ""}`).trim();
};
const tagsOf = (m: Raw): MbTag[] => (Array.isArray(m?.tags) ? m.tags : [])
  .map((t: Raw) => ({ name: String(t?.name ?? "").trim(), rating: String(t?.content_rating ?? "").toLowerCase() }))
  .filter((t: MbTag) => t.name);

function permitted(m: Raw, mode: Mode) {
  if (!m || mode.adult) return false;
  if (!ALLOWED.has(String(m.content_rating || "").toLowerCase())) return false;
  const badTag = tagsOf(m).some((t) => NEVER.some((word) => t.name.toLowerCase().includes(word)));
  const badText = [nameOf(m), m.description || "", ...titlesOf(m).map((t) => t.title)]
    .some((text) => /\b(loli|lolicon|shota|shotacon)\b/i.test(String(text || "")));
  return !badTag && !badText;
}

const coverOf = (m: Raw) => String(m?.cover?.x350 || m?.cover?.x250 || m?.cover?.raw || "");

function toTitle(m: Raw): Title {
  const name = nameOf(m);
  const tags: string[] = [...new Set(tagsOf(m).map((t) => t.name))];
  const start = String(m?.published?.start_date || "");
  const year = Number(start.slice(0, 4)) || null;
  return {
    ...blank,
    id: String(m.id), catalog: FORMAT, catalogId: String(m.id),
    kind: KIND_BACK[String(m.type || "").toLowerCase()] || "MANGA",
    name, otherNames: [...new Set(titlesOf(m).map((t) => t.title.trim()).filter((t) => t && t !== name))],
    cover: coverOf(m), text: plain(m.description || ""), year, date: start.slice(0, 10),
    status: STATUS[String(m.status || "").toLowerCase()] || "",
    country: COUNTRY_BACK[String(m.original_language || "").toLowerCase()] || "",
    genres: tags, tags,
    score: typeof m.rating === "number" ? Math.round(m.rating) : null,
    popularity: typeof m.popularity === "number" ? m.popularity : null,
    count: Number(m.total_chapters) > 0 ? Number(m.total_chapters) : null,
    maker: null, people: [], adult: false,
  };
}

export async function list(mode: Mode, query: Query): Promise<Page<Title>> {
  const page = Math.max(1, query.page ?? 1), perPage = Math.min(50, query.perPage ?? 28);
  const params: Record<string, string | string[]> = {
    content_rating: ["safe", "suggestive"], page: String(page), limit: String(perPage),
  };
  if (query.q?.trim()) params.q = query.q.trim();
  const kind = query.kind ? KINDS[query.kind] : "";
  if (kind) params.type = kind;
  const status = query.status ? STATUS_BACK[query.status] : "";
  if (status) params.status = status;
  const country = query.country ? COUNTRIES[query.country] : "";
  if (country) params.original_language = country;
  if (query.tags?.length) { params.tag = query.tags.filter(Boolean); params.tag_mode = "and"; }
  const notTags = (query.notTags ?? []).filter((value) => /^\d+$/.test(value));
  if (notTags.length) params.tag_not = notTags;
  if (query.year) params.published_start_date_lower = `${query.year}-01-01`;
  if (query.year || query.yearTo) params.published_start_date_upper = `${query.yearTo ?? query.year}-12-31`;
  if (query.minScore) params.rating_lower = String(query.minScore);
  const sort = query.sort ? SORTS[query.sort] : "";
  if (sort) params.sort_by = sort;
  else if (!query.q?.trim()) params.sort_by = "popularity_desc";
  const data = await ask("/v2/series/search", params, 3600);
  const items = (Array.isArray(data?.data) ? data.data : []).filter((m: Raw) => permitted(m, mode)).map(toTitle);
  return { items, page, hasNext: !!data?.pagination?.next, total: Number(data?.pagination?.count) || null };
}

export async function details(mode: Mode, id: string, _language: string): Promise<MangabakaDetails | null> {
  if (!/^\d{1,9}$/.test(id)) return null;
  const found = await ask(`/v2/series/${id}`, { schema: "full" }, 24 * 3600);
  const m = found?.data;
  if (!m || !permitted(m, mode)) return null;
  const title = toTitle(m);
  const source = m.source || {};
  const refs: MangabakaRefs = {
    anilist: source.anilist?.id ? String(source.anilist.id) : undefined,
    mangaUpdates: source.manga_updates?.id ? String(source.manga_updates.id) : undefined,
    mal: source.my_anime_list?.id ? String(source.my_anime_list.id) : undefined,
    title: title.name,
  };
  return {
    ...title, units: [], seasons: [], related: [], recommended: [], pictures: title.cover ? [title.cover] : [],
    trailer: "", facts: [], refs,
  };
}

export async function facets(mode: Mode): Promise<Facets> {
  let tags: Facets["tags"] = [];
  try {
    const data = await ask("/v1/tags", { content_rating: ["safe", "suggestive"], limit: "100", page: "1" }, 24 * 3600);
    tags = (Array.isArray(data?.data) ? data.data : [])
      .filter((t: Raw) => t && t.id && t.name && !NEVER.some((word) => String(t.name).toLowerCase().includes(word)))
      .map((t: Raw) => ({ id: String(t.id), name: String(t.name), group: String(t.group || t.category || "Tags") }));
  } catch {
    tags = [];
  }
  return {
    sorts: Object.keys(SORTS), genres: [], tags,
    kinds: mode.adult ? [] : ["MANGA", "NOVEL", "MANHWA", "MANHUA", "OEL", "OTHER"],
    statuses: ["RELEASING", "FINISHED", "HIATUS", "CANCELLED", "NOT_YET_RELEASED"],
    countries: mode.adult ? [] : ["JP", "KR", "CN", "US"],
    supports: ["q", "tags", "notTags", "kind", "status", "country", "year", "yearTo", "minScore", "sort", "page"],
  };
}
