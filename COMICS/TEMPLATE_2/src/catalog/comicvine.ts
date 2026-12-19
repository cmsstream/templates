import "@/lib/server-only";
import { CatalogDown, getJson, linkOf } from "./http";
import { isBlocked } from "./safety";
import { blank, emptyPage, plain, type Details, type Facets, type Named, type Page, type Person, type Query, type Title, type Unit } from "./types";

type Raw = any;
/** Comic Vine has no adult flag. An adult website shows only the series of these publishers (names of Comic Vine). */
const ADULT_PUBLISHERS = ["Eros Comix", "Amerotica", "Slipshine", "Class Comics", "Last Gasp", "Iron Circus Comics"];
/** These publish only adult comics: a website for all ages never shows them. (The last two above publish both kinds.) */
const ADULT_ONLY = ["Eros Comix", "Amerotica", "Slipshine", "Class Comics"];

/** API link "comicvine": address https://comicvine.gamespot.com/api, key = the Comic Vine API key. */
async function ask(path: string, params: Record<string, unknown> = {}, seconds = 6 * 3600): Promise<Raw> {
  const link = linkOf("comicvine");
  if (!link) throw new CatalogDown("no API link comicvine");
  const search = new URLSearchParams({ format: "json" });
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") search.set(k, String(v));
  const name = `comicvine:${path}?${search}`; // the name in the memory: without the key
  search.set("api_key", link.key);
  const data = await getJson<Raw>(`${link.url}${path}/?${search}`, { headers: { "User-Agent": "cms-template", Accept: "application/json" } }, seconds, name);
  if (data && data.status_code !== 1 && data.status_code !== 101) throw new CatalogDown(`Comic Vine ${data.status_code}`); // 101: not found
  return data;
}

const FIELDS = "id,name,image,deck,description,start_year,publisher,count_of_issues,date_last_updated,aliases";
const image = (i: Raw, size = "medium_url") => i?.[size] || i?.original_url || "";
const clean = (text: string) => text.trim().replace(/[,:|]/g, " ");

function toTitle(v: Raw, adult: boolean): Title {
  return {
    ...blank, id: String(v.id), catalog: "comicvine", catalogId: String(v.id), kind: "SERIES", name: v.name ?? "",
    otherNames: String(v.aliases ?? "").split("\n").map((a) => a.trim()).filter(Boolean), cover: image(v.image), banner: image(v.image, "screen_large_url"),
    text: plain(v.deck || v.description), year: Number(v.start_year) || null, count: v.count_of_issues ?? null,
    date: String(v.date_last_updated ?? "").slice(0, 10), maker: v.publisher ? { id: String(v.publisher.id), name: v.publisher.name } : null, adult,
  };
}
const permitted = (t: Title) => (t.adult ? !isBlocked([t.name, t.text, ...t.otherNames], []) : !ADULT_ONLY.includes(t.maker?.name ?? ""));
const unitPermitted = (u: Unit, adult: boolean) => !adult || !isBlocked([u.name, u.text], []);

const SORTS: Record<string, string> = {
  updated: "date_last_updated:desc", newest: "date_added:desc", az: "name:asc", za: "name:desc", oldest: "date_added:asc",
};

/** The IDs of all the series of a publisher, the newest first (Comic Vine cannot filter the series by publisher). */
async function seriesOf(publisher: string): Promise<string[]> {
  const data = await ask(`/publisher/4010-${publisher.replace(/\D/g, "")}`, { field_list: "volumes" }, 24 * 3600).catch(() => null);
  return (data?.results?.volumes ?? []).map((v: Raw) => Number(v.id)).sort((a: number, b: number) => b - a).map(String);
}
async function adultSeries(maker?: string, only = ADULT_PUBLISHERS): Promise<string[]> {
  const makers = (await publishers(true)).filter((p) => only.includes(p.name) && (!maker || p.id === maker));
  return (await Promise.all(makers.map((p) => seriesOf(p.id)))).flat();
}

/** The series. maker: a publisher ID of publishers(). */
export async function list(adult: boolean, query: Query): Promise<Page<Title>> {
  const page = Math.max(1, query.page ?? 1), limit = Math.min(100, query.perPage ?? 30), offset = (page - 1) * limit;
  const q = clean(query.q ?? "");
  const sort = SORTS[query.sort ?? "updated"] ?? SORTS.updated;
  const ids = adult ? await adultSeries(query.maker) : query.maker ? await seriesOf(query.maker) : null;
  let items: Raw[], total: number;
  if (ids) {
    if (!ids.length) return emptyPage(page);
    // Comic Vine takes 100 series in one answer: read the first 500 of the publishers, then filter, sort and cut here.
    const parts = Array.from({ length: Math.ceil(Math.min(ids.length, 500) / 100) }, (_, i) => ids.slice(i * 100, i * 100 + 100));
    const found = (await Promise.all(parts.map((p) => ask("/volumes", { field_list: FIELDS, limit: 100, filter: `id:${p.join("|")}` })))).flatMap((d) => d?.results ?? []);
    const [field, way] = sort.split(":");
    const value = (v: Raw) => (field === "name" ? String(v.name ?? "").toLowerCase() : field === "date_added" ? Number(v.id) : String(v[field] ?? ""));
    const all = found.filter((v) => !q || String(v.name).toLowerCase().includes(q.toLowerCase()))
      .sort((a, b) => (value(a) < value(b) ? -1 : 1) * (way === "asc" ? 1 : -1));
    total = all.length;
    items = all.slice(offset, offset + limit);
  } else {
    const data = await ask("/volumes", { field_list: FIELDS, limit, offset, filter: q ? `name:${q}` : "", sort });
    total = data?.number_of_total_results ?? 0;
    items = data?.results ?? [];
  }
  return { items: items.map((v) => toTitle(v, adult)).filter((t) => t.cover && permitted(t)), page, hasNext: offset + limit < total, total };
}

const toUnit = (i: Raw): Unit => ({
  id: String(i.id), number: String(i.issue_number ?? ""), season: null, name: i.name ?? "", date: i.store_date || i.cover_date || "",
  image: image(i.image), text: plain(i.deck || i.description), minutes: null, pages: null,
});
const people = (l: Raw[] | undefined, role: string): Person[] =>
  (l ?? []).map((p) => ({ id: String(p.id), name: p.name, image: image(p.image), role: p.role || role }));

/** The newest issues (a shelf of new releases). An issue opens /title/<series.id>/<id>. */
export async function newIssues(adult: boolean, page = 1, limit = 24): Promise<(Unit & { series: Named })[]> {
  const today = new Date().toISOString().slice(0, 10);
  const only = adult ? `volume:${(await adultSeries()).slice(0, 150).join("|")},` : "";
  const data = await ask("/issues", {
    field_list: "id,name,issue_number,cover_date,store_date,image,volume,deck", limit, offset: (page - 1) * limit, sort: "cover_date:desc",
    filter: `${only}cover_date:1980-01-01|${today}`,
  });
  // An issue does not say its publisher: for all ages, leave out the issues of the series of the adult publishers.
  const hidden = new Set(adult ? [] : await adultSeries(undefined, ADULT_ONLY));
  return (data?.results ?? []).filter((i: Raw) => !hidden.has(String(i.volume?.id))).map((i: Raw) => ({ ...toUnit(i), series: { id: String(i.volume?.id), name: i.volume?.name ?? "" } }))
    .filter((i: Unit & { series: Named }) => !adult || !isBlocked([i.name, i.text, i.series.name], []));
}

export async function details(adult: boolean, id: string): Promise<Details | null> {
  if (!/^\d{1,9}$/.test(id)) return null;
  const [data, issues] = await Promise.all([
    ask(`/volume/4050-${id}`, { field_list: `${FIELDS},characters,people` }),
    ask("/issues", { field_list: "id,name,issue_number,cover_date,store_date,image,deck", filter: `volume:${id}`, sort: "cover_date:asc", limit: 100 }),
  ]);
  if (!data?.results?.id) return null;
  const title = { ...toTitle(data.results, adult), text: plain(data.results.description || data.results.deck) };
  if (!permitted(title) || (adult && !ADULT_PUBLISHERS.includes(title.maker?.name ?? ""))) return null;
  const same = title.maker ? await list(adult, { maker: title.maker.id, perPage: 13 }).catch(() => null) : null;
  return {
    ...title, units: (issues?.results ?? []).map(toUnit).filter((u: Unit) => unitPermitted(u, adult)), seasons: [], related: [], pictures: [], trailer: "", facts: [],
    people: [...people(data.results.people, "creator").slice(0, 12), ...people(data.results.characters, "character").slice(0, 18)],
    recommended: (same?.items ?? []).filter((t) => t.id !== id).slice(0, 12),
  };
}

export type Issue = Unit & { people: Person[]; arcs: Named[]; facts: { key: string; value: string }[] };
/** One issue with its credits (role "character" for the characters) and story arcs. */
export async function issue(id: string, adult = false): Promise<Issue | null> {
  if (!/^\d{1,9}$/.test(id)) return null;
  const data = await ask(`/issue/4000-${id}`, {
    field_list: "id,name,issue_number,cover_date,store_date,image,deck,description,person_credits,character_credits,story_arc_credits" });
  const i = data?.results;
  if (!i?.id || !unitPermitted(toUnit(i), adult)) return null;
  return {
    ...toUnit(i), people: [...people(i.person_credits, "creator"), ...people(i.character_credits, "character")],
    arcs: (i.story_arc_credits ?? []).map((a: Raw) => ({ id: String(a.id), name: a.name })), facts: await metronFacts(id),
  };
}

/** API link "metron": address https://metron.cloud/api, key = user:password of Metron. Pages, price and rating of an issue. */
async function metronFacts(comicVineId: string): Promise<{ key: string; value: string }[]> {
  const link = linkOf("metron");
  if (!link?.key) return [];
  const headers = { Authorization: `Basic ${btoa(String.fromCharCode(...new TextEncoder().encode(link.key)))}`, "User-Agent": "cms-template" };
  const found = await getJson<Raw>(`${link.url}/issue/?cv_id=${comicVineId}`, { headers }, 24 * 3600).catch(() => null);
  const id = found?.results?.[0]?.id;
  const data = id ? await getJson<Raw>(`${link.url}/issue/${id}/`, { headers }, 24 * 3600).catch(() => null) : null;
  return [...(data?.page ? [{ key: "pages", value: String(data.page) }] : []), ...(data?.price ? [{ key: "price", value: String(data.price) }] : []),
    ...(data?.rating?.name ? [{ key: "rating", value: String(data.rating.name) }] : [])];
}

export type Publisher = Named & { image: string; text: string };
export async function publishers(adult: boolean, page = 1): Promise<Publisher[]> {
  const fields = { field_list: "id,name,image,deck" };
  const raw: Raw[] = adult
    ? (await Promise.all(ADULT_PUBLISHERS.map((n) => ask("/publishers", { ...fields, filter: `name:${n}`, limit: 10 }, 24 * 3600))))
      .flatMap((d) => d?.results ?? []).filter((p) => ADULT_PUBLISHERS.includes(p.name))
    : ((await ask("/publishers", { ...fields, limit: 60, offset: (page - 1) * 60, sort: "date_last_updated:desc" }, 24 * 3600))?.results ?? [])
      .filter((p: Raw) => !ADULT_ONLY.includes(p.name));
  return raw.map((p) => ({ id: String(p.id), name: p.name, image: image(p.image), text: plain(p.deck) }));
}

export type Character = Named & { image: string; text: string; maker: string; count: number };
export async function characters(q = "", page = 1, limit = 30): Promise<Character[]> {
  const data = await ask("/characters", {
    field_list: "id,name,image,deck,publisher,count_of_issue_appearances", limit, offset: (page - 1) * limit,
    filter: q ? `name:${clean(q)}` : "", sort: "date_last_updated:desc" });
  return (data?.results ?? []).map((c: Raw) => ({
    id: String(c.id), name: c.name, image: image(c.image), text: plain(c.deck), maker: c.publisher?.name ?? "", count: c.count_of_issue_appearances ?? 0 }));
}

export async function facets(): Promise<Facets> {
  return { sorts: Object.keys(SORTS), genres: [], tags: [], kinds: [], statuses: [], countries: [], supports: ["q", "maker", "sort", "page"] };
}
