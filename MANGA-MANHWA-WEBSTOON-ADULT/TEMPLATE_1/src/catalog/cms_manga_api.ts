import "@/lib/server-only";
import { CatalogDown, getJson, linkOf } from "./http";
import { isBlocked, tagIsBlocked } from "./safety";
import { blank, type Details, type Facets, type Page, type Query, type Title, type Unit } from "./types";

// cms_manga_api: titles, chapters and page pictures from the API link "cms_manga_api" (no key). With this link, the
// templates do not use AniList, MangaDex or MyAnimeList. The endpoints and the fields: CMS_MANGA_API.md (next to the templates).
const FORMAT = "cms_manga_api";
type Mode = { adult: boolean };
type Raw = any;

export const isOn = () => !!linkOf(FORMAT);

async function ask(path: string, seconds: number): Promise<Raw> {
  const link = linkOf(FORMAT);
  if (!link) throw new CatalogDown("no API link");
  return getJson<Raw>(`${link.url}${path}`, { headers: { "User-Agent": "cms-template" } }, seconds);
}

/** The API gives relative addresses (/uploads/..., /chapters/...). */
// The API gives relative addresses (/uploads/..., /chapters/...). The Worker of the static build writes /_media/...
// (its relay: handleMedia in TEMPLATES/worker/src/keyed.ts); other relative addresses go on the base of the API link.
const picture = (path: unknown) => (!path ? "" : /^(https?:\/\/|\/_media\/)/.test(String(path)) ? String(path) : `${linkOf(FORMAT)?.url ?? ""}${path}`);

const STATUS: Record<string, string> = { Ongoing: "RELEASING", Completed: "FINISHED", Hiatus: "HIATUS", Cancelled: "CANCELLED" };
const NEVER = ["loli", "shota"]; // not on any website, also when the API does not mark the title as adult

function permitted(m: Raw, mode: Mode) {
  const genres: string[] = m.genres ?? [];
  return !!m.is_adult === mode.adult && !genres.some((g) => NEVER.includes(g.toLowerCase()))
    && (!mode.adult || !isBlocked([m.title, m.title_romanized], genres));
}

function toTitle(m: Raw): Title {
  const genres: string[] = m.genres ?? [];
  return {
    ...blank, id: String(m.id), catalog: FORMAT, catalogId: String(m.id), kind: genres.includes("One Shot") ? "ONE_SHOT" : "MANGA",
    name: m.title || m.title_romanized || m.title_native || "", otherNames: [m.title_romanized, m.title_native].filter(Boolean),
    cover: m.is_blurworthy && !m.is_adult ? "" : picture(m.photo), // a website for all ages shows no cover that needs a blur
    status: STATUS[m.status] ?? "", country: m.country_of_origin ?? "", genres,
    score: m.rating_count ? Math.round(m.avg_rating * 10) : null, popularity: m.tracked_count ?? null, count: m.chapter_count || null,
    adult: !!m.is_adult,
  };
}

// The title page needs the genres and the status, and only the lists have them: keep the titles of the lists.
const known = new Map<string, Raw>();
function keep(items: Raw[]) {
  if (known.size > 5000) known.clear();
  for (const m of items) if (m.genres || !known.has(String(m.id))) known.set(String(m.id), m);
  return items;
}

/** The latest updates: the only list with pages, and the only one that gives the genres and is_adult. */
async function latest(mode: Mode, page: number, limit: number): Promise<{ items: Raw[]; hasNext: boolean }> {
  const found = await ask(`/api/manga/section/latest-updates?page=${page}&limit=${limit}${mode.adult ? "&adult=1" : ""}`, 600);
  return { items: keep(found?.manga_list ?? []), hasNext: !!found?.pagination?.next_cursor };
}

// The other lists have one page. Their titles have no genres and no is_adult: adult=0 leaves the adult titles out.
const SECTIONS: Record<string, string> = {
  trending: "id=top_rated&adult=0&range=daily", popular: "id=top_rated&adult=0&range=monthly",
  score: "id=top_rated&adult=0&range=monthly", newest: "id=recently_added&adult=0&range=daily",
};

const SCAN = 4, SCAN_LIMIT = 28; // the API has no filters: one filtered page looks at 4 pages of the latest updates

export async function list(mode: Mode, query: Query): Promise<Page<Title>> {
  if (query.q?.trim()) throw new CatalogDown("cms_manga_api has no search endpoint yet");
  const page = Math.max(1, query.page ?? 1), perPage = Math.min(50, query.perPage ?? 28);
  const titles = (items: Raw[]) => [...new Map(items.filter((m) => permitted(m, mode)).map((m) => [m.id, toTitle(m)])).values()];
  const genres = (query.genres ?? []).filter(Boolean), notGenres = query.notGenres ?? [];

  // 18+: adult=1 gives the adult titles mixed with the others, thus one page also looks at 4 pages of the latest updates.
  if (mode.adult || genres.length || notGenres.length || query.status || query.country) {
    const first = (page - 1) * SCAN + 1;
    const found = await Promise.all(Array.from({ length: SCAN }, (_, i) => latest(mode, first + i, SCAN_LIMIT)));
    const items = titles(found.flatMap((f) => f.items)).filter((t) => genres.every((g) => t.genres.includes(g))
      && !notGenres.some((g) => t.genres.includes(g)) && (!query.status || t.status === query.status) && (!query.country || t.country === query.country));
    // 18+: the titles of the sections cannot be checked (no genres, no is_adult). The popular lists are the best of these titles.
    const by = mode.adult && (query.sort === "score" ? "score" : ["trending", "popular"].includes(query.sort ?? "") ? "popularity" : null);
    if (by) items.sort((a, b) => (b[by] ?? -1) - (a[by] ?? -1));
    const shown = by || perPage <= 10 ? items.slice(0, perPage) : items; // 10 or less: a short box without a next page
    return { items: shown, page, hasNext: found[SCAN - 1].hasNext, total: null };
  }
  const section = SECTIONS[query.sort ?? ""];
  if (section) {
    if (page > 1) throw new CatalogDown("this list has one page");
    const found = await ask(`/api/manga/section?${section}&limit=${perPage}`, 1800);
    return { items: titles(keep(found?.items ?? [])), page, hasNext: false, total: null };
  }
  const found = await latest(mode, page, perPage);
  return { items: titles(found.items), page, hasNext: found.hasNext, total: null };
}

/** One entry for each chapter number: the language of the website, else English, else any. The first group of the API wins. */
async function chapterList(id: string, language: string): Promise<Raw[]> {
  const all: Raw[] = (await ask(`/api/manga/${id}/chapters/list`, 600)) ?? [];
  const filled = all.filter((c) => c.page_count !== 0);
  const inLanguage = (code: string) => filled.filter((c) => c.language === code);
  const chosen = [inLanguage(language), inLanguage("en"), filled].find((c) => c.length) ?? [];
  const byNumber = new Map<string, Raw>();
  for (const c of chosen) if (!byNumber.has(String(c.chapter_number))) byNumber.set(String(c.chapter_number), c);
  return [...byNumber.values()].sort((a, b) => a.chapter_number - b.chapter_number);
}

/** The unit ID is the chapter number (it shows in the address and in the reader), not the ID of the API. */
const toUnit = (c: Raw): Unit => ({
  id: String(c.chapter_number), number: String(c.chapter_number), season: Number(c.volume_number) || null,
  name: /^(chapter|episode|ch\.?|ep\.?)\s*[\d.]+$/i.test(c.chapter_title ?? "") ? "" : c.chapter_title ?? "", // "Chapter 1" says nothing new
  date: String(c.date_added ?? "").slice(0, 10), image: "", text: "", minutes: null, pages: c.page_count ?? null,
});

const imagesOf = (chapterId: unknown) => ask(`/api/uploads/${chapterId}/images`, 600);

export async function details(mode: Mode, id: string, language: string): Promise<Details | null> {
  if (!/^\d{1,9}$/.test(id)) return null;
  const chapters = await chapterList(id, language);
  let m = known.get(id);
  if (!m && chapters.length && mode.adult) { // a title opened directly: look for it in the latest updates
    await list(mode, {});
    m = known.get(id);
  }
  if (!m) {
    if (!chapters.length) return null;
    // 18+: a title without genres cannot pass the safety rule. It needs the details endpoint of the API.
    if (mode.adult) throw new CatalogDown("cms_manga_api has no details endpoint yet");
    m = (await imagesOf(chapters[0].id))?.manga; // only the name, the cover and the country
    if (!m) return null;
  }
  if (!permitted(m, mode)) return null;
  const title = toTitle(m);
  return { ...title, count: title.count ?? (chapters.length || null), units: chapters.map(toUnit), seasons: [], related: [], recommended: [], pictures: [], trailer: "", facts: [] };
}

export type Picture = { src: string; width: number; height: number };
/** The page pictures of one chapter, in order. Ask details() first: it checks the title. */
export async function pages(id: string, unitId: string, language: string): Promise<Picture[]> {
  const chapter = (await chapterList(id, language)).find((c) => String(c.chapter_number) === unitId);
  const found = chapter ? await imagesOf(chapter.id) : null;
  return (found?.images ?? []).filter((i: Raw) => i.url).map((i: Raw) => ({ src: picture(i.url), width: i.w, height: i.h }));
}

/** The page data of "View all" is one flat list: each value is the place of another value in it. -5 is null. */
export function decode(flat: Raw[]): Raw {
  const seen = new Map<number, Raw>();
  const at = (index: number): Raw => {
    if (index < 0) return null;
    if (seen.has(index)) return seen.get(index);
    const raw = flat[index];
    if (raw === null || typeof raw !== "object") return raw;
    const value: Raw = Array.isArray(raw) ? [] : {};
    seen.set(index, value);
    if (Array.isArray(raw)) raw.forEach((ref) => value.push(at(ref)));
    else for (const key of Object.keys(raw)) value[at(Number(key.slice(1)))] = at(raw[key]);
    return value;
  };
  return at(0);
}

export async function facets(mode: Mode): Promise<Facets> {
  const flat = await ask("/view-all/latest-updates.data?_routes=pages%2FViewAllPage", 24 * 3600);
  const all: string[] = (Array.isArray(flat) ? decode(flat) : null)?.["pages/ViewAllPage"]?.data?.allGenres ?? [];
  if (!all.length) throw new CatalogDown("no genres");
  const genres = all.filter((g) => !NEVER.includes(g.toLowerCase()) && (!mode.adult || !tagIsBlocked(g)));
  return {
    sorts: [mode.adult ? "newest" : "updated"], genres: genres.map((g) => ({ id: g, name: g })), tags: [], kinds: [],
    statuses: ["RELEASING", "FINISHED", "HIATUS"], countries: ["JP", "KR", "CN"],
    supports: ["genres", "notGenres", "status", "country", "sort", "page"],
  };
}
