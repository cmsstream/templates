import "@/lib/server-only";
import { CatalogDown, getJson, linkOf } from "./http";
import { isBlocked, tagIsBlocked } from "./safety";
import { blank, emptyPage, plain, type Details, type Facets, type Named, type Page, type Query, type Title } from "./types";

type Raw = any;
/** API link "theporndb": address https://api.theporndb.net, key = the API token of ThePornDB. */
async function ask(path: string, params: Record<string, unknown> = {}, seconds = 1800): Promise<Raw> {
  const link = linkOf("theporndb");
  if (!link) throw new CatalogDown("no API link theporndb");
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") search.set(k, String(v));
  return getJson<Raw>(`${link.url}${path}?${search}`, { headers: { Authorization: `Bearer ${link.key}`, Accept: "application/json" } }, seconds);
}

const picture = (b: Raw, size: string) => b?.[size] || b?.large || b?.full || "";
const face = (p: Raw) => p.face || p.thumbnail || p.image || "";

function toTitle(s: Raw): Title {
  const id = String(s._id ?? s.id);
  return {
    ...blank, id, catalog: "theporndb", catalogId: id, kind: "SCENE", name: s.title ?? "", wide: true, adult: true,
    cover: picture(s.background, "medium") || s.image || "", banner: picture(s.background, "full") || s.image || "", text: plain(s.description),
    date: s.date ?? "", year: s.date ? Number(s.date.slice(0, 4)) : null, score: s.rating ? Math.min(100, Math.round(s.rating * 20)) : null, // 0 to 5
    minutes: s.duration ? Math.max(1, Math.round(s.duration / 60)) : null, tags: (s.tags ?? []).map((t: Raw) => t.name),
    maker: s.site ? { id: String(s.site.id), name: s.site.name } : null,
    people: (s.performers ?? []).map((p: Raw) => ({
      id: String(p.parent?._id ?? p._id ?? p.id), name: p.parent?.name ?? p.name, image: face(p), role: p.parent?.extras?.gender ?? p.extra?.gender ?? "" })),
  };
}

/** The safety rule, and: no performer who was under 18 at the date of the scene (when the birthday is known). */
function permitted(s: Raw) {
  const young = (s.performers ?? []).some((p: Raw) => {
    const birthday = p.parent?.extras?.birthday ?? p.extra?.birthday;
    if (!birthday || !s.date) return false;
    const adultFrom = new Date(birthday);
    adultFrom.setUTCFullYear(adultFrom.getUTCFullYear() + 18);
    return new Date(s.date) < adultFrom;
  });
  return !young && !isBlocked([s.title, s.description], (s.tags ?? []).map((t: Raw) => t.name));
}

const SORTS: Record<string, string> = {
  newest: "recently_released", added: "recently_created", updated: "recently_updated", longest: "duration_desc", shortest: "duration_asc",
  oldest: "former_released", relevant: "most_relevant",
};

const more = (data: Raw, page: number) => ({ page, hasNext: page < (data?.meta?.last_page ?? 1), total: data?.meta?.total ?? null });

/** tags: tag IDs of facets(); maker: a channel ID of sites(); person: a performer ID of performers(). */
export async function list(query: Query): Promise<Page<Title>> {
  const page = Math.max(1, query.page ?? 1);
  const data = await ask("/scenes", {
    q: query.q?.trim(), page, per_page: Math.min(25, query.perPage ?? 24), orderBy: SORTS[query.sort ?? (query.q ? "relevant" : "newest")] ?? SORTS.newest,
    ...Object.fromEntries((query.tags ?? []).map((t) => [`tags[${t}]`, t])), tag_and: query.tags?.length ? 1 : undefined,
    site_id: query.maker, performer_id: query.person, year: query.year,
  });
  return data ? { items: (data.data ?? []).filter(permitted).map(toTitle), ...more(data, page) } : emptyPage(page);
}

export async function details(id: string): Promise<Details | null> {
  if (!/^\d{1,12}$/.test(id)) return null;
  const s = (await ask(`/scenes/${id}`))?.data;
  if (!s || !permitted(s)) return null;
  const similar = await ask(`/scenes/${id}/similar`).catch(() => null);
  return {
    ...toTitle(s), units: [], seasons: [], related: [], pictures: [], trailer: "", facts: [],
    recommended: (similar?.data ?? []).filter(permitted).map(toTitle),
  };
}

/** A site of ThePornDB (a channel), or a performer. */
export type Channel = Named & { image: string; text: string };
const toSite = (s: Raw): Channel => ({ id: String(s.id), name: s.name, image: s.logo || s.poster || "", text: plain(s.description) });
const toPerformer = (p: Raw): Channel => ({ id: String(p._id), name: p.name, image: face(p), text: plain(p.bio) });

export async function sites(q = "", page = 1, letter = ""): Promise<Page<Channel>> {
  const data = await ask("/sites", { q, page, letter, per_page: 48, orderBy: q ? "most_relevant" : letter ? "asc_name" : "recently_updated" });
  return { items: (data?.data ?? []).filter((s: Raw) => !isBlocked([s.name], [])).map(toSite), ...more(data, page) };
}
export async function site(id: string): Promise<Channel | null> {
  const s = /^\d+$/.test(id) ? (await ask(`/sites/${id}`))?.data : null;
  return s && !isBlocked([s.name], []) ? toSite(s) : null;
}
export async function performers(q = "", page = 1, letter = ""): Promise<Page<Channel>> {
  const data = await ask("/performers", {
    q, page, letter, per_page: 48, age: 18, age_operation: ">=", orderBy: q ? "most_relevant" : letter ? "asc_name" : "recently_updated" });
  return { items: (data?.data ?? []).map(toPerformer), ...more(data, page) };
}
export async function performer(id: string): Promise<Channel | null> {
  const p = /^\d+$/.test(id) ? (await ask(`/performers/${id}`))?.data : null;
  return p ? toPerformer(p) : null;
}

export async function facets(): Promise<Facets> {
  const data = await ask("/tags", { orderBy: "asc_name" }, 24 * 3600);
  return {
    sorts: Object.keys(SORTS), genres: [], kinds: [], statuses: [], countries: [],
    tags: (data?.data ?? []).filter((t: Raw) => !tagIsBlocked(t.name)).map((t: Raw) => ({ id: String(t.id), name: t.name, group: t.parents?.[0]?.name ?? "" })),
    supports: ["q", "tags", "maker", "person", "year", "sort", "page"],
  };
}
