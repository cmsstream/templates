import "@/lib/server-only";
import { CatalogDown, getJson, linkOf } from "./http";
import { isBlocked, tagIsBlocked } from "./safety";
import { blank, emptyPage, plain, type Details, type Facets, type Named, type Page, type Query, type Title } from "./types";

type Raw = any;
/** The player of AdultEmbed for one video, shown in a frame. Its terms: never cover, crop or block it (it shows their ads). */
export type VideoDetails = Details & { player: string };

/** API link "adultembed": address https://adultembed.com/api, key = the free API key. Documentation: https://adultembed.com/api/docs/ */
async function ask(path: string, params: Record<string, unknown> = {}, seconds = 1800): Promise<Raw> {
  const link = linkOf("adultembed");
  if (!link) throw new CatalogDown("no API link adultembed");
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") search.set(k, String(v));
  return getJson<Raw>(`${link.url}${path}${search.size ? `?${search}` : ""}`, { headers: { "X-API-Key": link.key, Accept: "application/json" } }, seconds);
}

const SLUG = /^[\w-]{1,80}$/;
const names = (list: Raw): string[] => (list ?? []).map((x: Raw) => (typeof x === "string" ? x : x?.name ?? "")).filter(Boolean);
/** The safety rule, with all the tags and categories of the video. */
const permitted = (v: Raw) => !isBlocked([v.title, v.description, v.studio?.name], [...names(v.tags), ...names(v.categories)]);

function toTitle(v: Raw): Title {
  const id = String(v.id);
  const date = String(v.published_at ?? "").slice(0, 10);
  const seconds = Number(v.duration_seconds) || 0;
  return {
    ...blank, id, catalog: "adultembed", catalogId: id, kind: "SCENE", name: plain(v.title), wide: true, adult: true,
    cover: v.thumbnail ?? "", banner: v.poster || v.thumbnail || "", text: plain(v.description),
    date, year: date ? Number(date.slice(0, 4)) : null, minutes: seconds ? Math.max(1, Math.round(seconds / 60)) : null, tags: names(v.tags),
    maker: v.studio && SLUG.test(v.studio.slug) ? { id: v.studio.slug, name: v.studio.name } : null,
    people: (v.performers ?? []).filter((p: Raw) => SLUG.test(p.slug)).map((p: Raw) => ({ id: p.slug, name: p.name, image: "", role: "" })),
  };
}
const titles = (data: Raw): Title[] => (data?.results ?? []).filter(permitted).map(toTitle);

const SORTS = ["newest", "popular", "updated", "longest", "shortest", "oldest"];

/** tags: tag IDs of facets(); maker: a channel ID of sites(); person: a performer ID of performers(). */
export async function list(query: Query): Promise<Page<Title>> {
  const page = Math.max(1, query.page ?? 1);
  const q = query.q?.trim();
  if (q && isBlocked([q], [])) return emptyPage(page);
  const sort = query.sort ?? (q ? "popular" : "newest");
  const data = await ask("/v1/search", {
    query: q, page, per_page: query.perPage ?? 12, sort: SORTS.includes(sort) ? sort : "newest",
    tags: query.tags?.join(","), studios: query.maker, performers: query.person,
    orientation: q || query.tags?.length || query.maker || query.person ? undefined : "straight", // the general lists only
  });
  return data ? { items: titles(data), page, hasNext: !!data.next_page, total: data.total ?? null } : emptyPage(page);
}

export async function details(id: string): Promise<VideoDetails | null> {
  if (!/^\d{1,12}$/.test(id)) return null;
  const [v, similar] = await Promise.all([ask(`/v1/videos/${id}`), ask(`/v1/videos/${id}/related`, { limit: 12 }).catch(() => null)]);
  if (!v?.id || !permitted(v)) return null;
  const player = String(v.embed?.url ?? "");
  return {
    ...toTitle(v), units: [], seasons: [], related: [], pictures: [], trailer: "", facts: [], recommended: titles(similar),
    player: player.startsWith("https://") ? player : "",
  };
}

/** A studio of AdultEmbed (a channel), or a performer. */
export type Channel = Named & { image: string; text: string };
const toChannel = (x: Raw): Channel => ({ id: x.slug, name: x.name, image: x.logo || x.image || "", text: "" });

const directory = (kind: "studios" | "performers") => async (q = "", page = 1, letter = ""): Promise<Page<Channel>> => {
  const data = await ask(`/taxonomy/${kind}/`, { search: q.trim(), starts_with: letter.toLowerCase(), page, per_page: 48 });
  return {
    items: (data?.results ?? []).filter((x: Raw) => SLUG.test(x.slug) && !isBlocked([x.name], [])).map(toChannel),
    page, hasNext: !!data?.next, total: data?.count ?? null,
  };
};
export const sites = directory("studios"), performers = directory("performers");

/** The API has no page for one studio: its name comes from its first video (the same question as list()), its logo from the list. */
export async function site(id: string): Promise<Channel | null> {
  const name = SLUG.test(id) ? (await list({ maker: id })).items[0]?.maker?.name : undefined;
  if (!name || isBlocked([name], [])) return null;
  const found = (await sites(name).catch(() => null))?.items.find((x) => x.id === id);
  return found ?? { id, name, image: "", text: "" };
}
export async function performer(id: string): Promise<Channel | null> {
  const p = SLUG.test(id) ? await ask(`/v1/performers/${id}`) : null;
  if (!p?.slug || (typeof p.age === "number" && p.age < 18) || isBlocked([p.name], [])) return null;
  return { id: p.slug, name: p.name, image: p.face || p.image || "", text: plain(p.bio) };
}

export async function facets(): Promise<Facets> {
  const data = await ask("/taxonomy/tags/", { per_page: 200 }, 24 * 3600); // the 200 biggest of some thousands
  return {
    sorts: SORTS, genres: [], kinds: [], statuses: [], countries: [],
    tags: (data?.results ?? []).filter((t: Raw) => SLUG.test(t.slug) && !tagIsBlocked(t.name)).map((t: Raw) => ({ id: t.slug, name: t.name, group: "" })),
    supports: ["q", "tags", "maker", "person", "sort", "page"],
  };
}
