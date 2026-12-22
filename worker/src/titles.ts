// The SEO pages of the Manga, Comics, Adult and Anime Adult templates: /, /title/<id>, /title/<id>/<unit>, the sitemap.
// cms_manga_api (manga, manga_adult), AniList (anime_adult, and manga without this API link), Comic Vine (comics, comics_adult) and AdultEmbed with PornAPI (adult), with the same cache as
// the browsers. The Movies templates: movies.ts. The Anime templates: page.ts.
import type { Site } from "../../kit/cms";
import { wordsFor } from "../../kit/text";
import { cachedAniList, plain, type Cache } from "./catalog";
import { askCatalog, keyedOf, type Relay } from "./keyed";
import { otherPage, type PageInfo } from "./page";
import { isBlocked, type Video } from "./safety";

export type Source = { site: Site; catalogs?: string; cache: Cache; aniList?: typeof fetch; relay?: Relay };
type Link = { id: string; name: string };
type Found = Link & { text: string; image?: string; genres: string[]; date: string; type: string; similar: Link[] };
/** null: the catalog has no such title; undefined: the catalog did not answer. */
type Answer<T> = Promise<T | null | undefined>;
type Catalog = { name: string; links(s: Source, page: number): Promise<Link[]>; title(s: Source, id: string): Answer<Found> };

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);

// --- AniList ----------------------------------------------------------------------------------------------------------
type Media = {
  id: number; type: string; isAdult: boolean; title: { romaji?: string; english?: string }; synonyms?: string[]; description?: string | null;
  coverImage?: { extraLarge?: string }; bannerImage?: string | null; genres?: string[]; tags?: { name: string }[]; startDate?: { year?: number };
  recommendations?: { nodes: { mediaRecommendation: Media | null }[] };
};
const MEDIA = `id type isAdult title { romaji english } synonyms description(asHtml: false) coverImage { extraLarge } bannerImage genres
  tags { name } startDate { year }`;

function aniListOf(type: "MANGA" | "ANIME", adult: boolean): Catalog {
  const permitted = (m: Media | null | undefined): m is Media => !!m && m.type === type && !!m.isAdult === adult && (!adult
    || !isBlocked([m.title.english, m.title.romaji, ...(m.synonyms ?? []), plain(m.description)], (m.tags ?? []).map((t) => t.name)));
  const toLink = (m: Media): Link => ({ id: String(m.id), name: m.title.english || m.title.romaji || "" });
  const ask = async <T,>(s: Source, query: string, variables: Record<string, unknown>): Answer<T> => {
    try {
      const answer = await cachedAniList(JSON.stringify({ query: query.replace(/\s+/g, " "), variables }), s.cache, s.aniList);
      if (answer.status === 404) return null;
      return answer.status === 200 ? ((await answer.json()) as { data?: T }).data : undefined;
    } catch {
      return undefined;
    }
  };
  return {
    name: "anilist",
    async links(s, page) {
      const data = await ask<{ Page: { media: Media[] } }>(s, `query ($page: Int, $type: MediaType, $adult: Boolean) { Page(page: $page, perPage: 40) {
        media(type: $type, isAdult: $adult, sort: [POPULARITY_DESC]) { ${MEDIA} } } }`, { page, type, adult });
      return (data?.Page.media ?? []).filter(permitted).map(toLink);
    },
    async title(s, id) {
      const data = await ask<{ Media: Media | null }>(s, `query ($id: Int) { Media(id: $id) { ${MEDIA}
        recommendations(perPage: 12, sort: RATING_DESC) { nodes { mediaRecommendation { ${MEDIA} } } } } }`, { id: Number(id) });
      if (!data) return data;
      const m = data.Media;
      if (!permitted(m)) return null;
      return {
        ...toLink(m), text: plain(m.description), image: m.coverImage?.extraLarge || m.bannerImage || undefined, genres: m.genres ?? [],
        date: m.startDate?.year ? String(m.startDate.year) : "", type: type === "MANGA" ? "ComicSeries" : "TVSeries",
        similar: (m.recommendations?.nodes ?? []).map((n) => n.mediaRecommendation).filter(permitted).map(toLink),
      };
    },
  };
}

// --- The catalogs with a key --------------------------------------------------------------------------------------------
async function keyed<T>(s: Source, format: string, path: string, params: Record<string, string | string[]>): Answer<T> {
  const query = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    if (Array.isArray(value)) for (const item of value) query.append(name, item);
    else if (value !== undefined && value !== null && value !== "") query.set(name, value);
  }
  const answer = await askCatalog(s.catalogs, format, path, query, s.cache, s.relay);
  if (answer.status === 404) return ((await answer.json()) as { error?: string }).error === "not found" ? null : undefined;
  return answer.ok ? ((await answer.json()) as T) : undefined;
}

// Comic Vine: the same publishers, fields and questions as src/catalog/comicvine.ts of the templates (one answer for the two).
const ADULT_PUBLISHERS = ["Eros Comix", "Amerotica", "Slipshine", "Class Comics", "Last Gasp", "Iron Circus Comics"];
const ADULT_ONLY = ["Eros Comix", "Amerotica", "Slipshine", "Class Comics"];
const FIELDS = "id,name,image,deck,description,start_year,publisher,count_of_issues,date_last_updated,aliases";
type Volume = {
  id: number; name?: string; image?: Record<string, string>; deck?: string | null; description?: string | null; start_year?: string;
  publisher?: { id: number; name: string } | null; aliases?: string | null;
};

function comicsOf(adult: boolean): Catalog {
  const ask = <T,>(s: Source, path: string, params: Record<string, string>) =>
    keyed<{ status_code: number; results: T }>(s, "comicvine", `${path}/`, { format: "json", ...params });
  const permitted = (v: Volume) => {
    const maker = v.publisher?.name ?? "";
    return adult ? ADULT_PUBLISHERS.includes(maker) && !isBlocked([v.name, v.deck, plain(v.description), v.aliases], []) : !ADULT_ONLY.includes(maker);
  };
  const toLinks = (volumes: Volume[] | undefined) => (volumes ?? []).filter((v) => v.name && permitted(v)).map((v) => ({ id: String(v.id), name: v.name ?? "" }));
  return {
    name: "comicvine",
    async links(s, page) {
      if (!adult) {
        const found = await ask<Volume[]>(s, "/volumes", { field_list: FIELDS, limit: "30", offset: String((page - 1) * 30), sort: "date_last_updated:desc" });
        return toLinks(found?.results);
      }
      if (page > 1) return [];
      const makers = (await Promise.all(ADULT_PUBLISHERS.map((n) =>
        ask<{ id: number; name: string }[]>(s, "/publishers", { field_list: "id,name,image,deck", filter: `name:${n}`, limit: "10" }))))
        .flatMap((d) => d?.results ?? []).filter((p) => ADULT_PUBLISHERS.includes(p.name));
      const ids = (await Promise.all(makers.map(async (p) =>
        ((await ask<{ volumes?: { id: number }[] }>(s, `/publisher/4010-${p.id}`, { field_list: "volumes" }))?.results?.volumes ?? [])
          .map((v) => Number(v.id)).sort((a, b) => b - a)))).flat().slice(0, 100);
      if (!ids.length) return [];
      return toLinks((await ask<Volume[]>(s, "/volumes", { field_list: FIELDS, limit: "100", filter: `id:${ids.join("|")}` }))?.results);
    },
    async title(s, id) {
      const found = await ask<Volume>(s, `/volume/4050-${id}`, { field_list: `${FIELDS},characters,people` });
      if (!found) return found;
      const v = found.results;
      if (!v?.id || !permitted(v)) return null;
      return {
        id, name: v.name ?? "", text: plain(v.description || v.deck), image: v.image?.medium_url || v.image?.original_url, genres: [],
        date: v.start_year ?? "", type: "ComicSeries", similar: [],
      };
    },
  };
}

const toVideoLinks = (list: Video[] = []): Link[] => list.filter((v) => v.id && v.title).map((v) => ({ id: String(v.id), name: plain(v.title) }));
/** PornAPI has the IDs pa-<number>, AdultEmbed the plain numbers. [the catalog, the ID in that catalog]: for the hidden titles too. */
const sourceOf = (catalog: string, id: string): [string, string] => (id.startsWith("pa-") ? ["pornapi", id.slice(3)] : [catalog, id]);
/** AdultEmbed and PornAPI, the same two as in the pages. keyed.ts applies the safety rule to their answers. */
const videos: Catalog = {
  name: "adultembed",
  async links(s, page) {
    const [first, second] = await Promise.all([ // the same questions as the home page: from the cache
      keyed<{ results: Video[] }>(s, "adultembed", "/v1/search", { page: String(page), per_page: "12", sort: "newest", orientation: "straight" }),
      keyed<{ items: Video[] }>(s, "pornapi", "/videos", { page: String(page), per_page: "12", orderby: "release_date", order: "desc" })]);
    return [...toVideoLinks(first?.results), ...toVideoLinks(second?.items).map((l) => ({ ...l, id: `pa-${l.id}` }))];
  },
  async title(s, id) {
    const [source, number] = sourceOf("adultembed", id);
    if (source === "pornapi") {
      const v = await keyed<Video>(s, "pornapi", `/videos/${number}`, {});
      return v && {
        id, name: plain(v.title), text: plain(v.description), image: (v.poster as { local_url?: string } | null)?.local_url,
        date: (v.release_date ?? "").slice(0, 10), genres: (v.tags as string[] ?? []).slice(0, 12), type: "CreativeWork", similar: [],
      };
    }
    const [v, related] = await Promise.all([
      keyed<Video>(s, "adultembed", `/v1/videos/${id}`, {}), keyed<{ results: Video[] }>(s, "adultembed", `/v1/videos/${id}/related`, { limit: "12" })]);
    if (!v) return v;
    return {
      id, name: plain(v.title), text: plain(v.description), image: v.thumbnail, date: (v.published_at ?? "").slice(0, 10),
      genres: (v.tags ?? []).slice(0, 12).map((t) => (typeof t === "string" ? t : t.name ?? "")), type: "CreativeWork", similar: toVideoLinks(related?.results),
    };
  },
};

// cms_manga_api: the same questions as src/catalog/cms_manga_api.ts of the templates (one answer for the two). It has no details
// of a title yet: the genres come from the latest updates, else the name and the cover from the first chapter.
type Manga = { id: number; title?: string; title_romanized?: string | null; title_native?: string | null; photo?: string; genres?: string[]; is_adult?: boolean; is_blurworthy?: boolean };
function cmsMangaOf(adult: boolean): Catalog {
  const ask = <T,>(s: Source, path: string, params: Record<string, string> = {}) => keyed<T>(s, "cms_manga_api", path, params);
  const latest = async (s: Source, page: number): Promise<Manga[]> => (await ask<{ manga_list: Manga[] }>(s, "/api/manga/section/latest-updates",
    { page: String(page), limit: "28", ...(adult ? { adult: "1" } : {}) }))?.manga_list ?? [];
  const four = async (s: Source, page: number) =>
    (await Promise.all([1, 2, 3, 4].map((n) => latest(s, (page - 1) * 4 + n)))).flat();
  const nameOf = (m: Manga) => m.title || m.title_romanized || m.title_native || "";
  return {
    name: "cms_manga_api",
    async links(s, page) {
      const found = (await four(s, page)).filter((m) => !!m.is_adult === adult);
      return [...new Map(found.map((m) => [m.id, { id: String(m.id), name: nameOf(m) }])).values()];
    },
    async title(s, id) {
      let m: Manga | null | undefined = (await four(s, 1)).find((x) => String(x.id) === id);
      if (!m) {
        if (adult) return undefined; // the rule needs the genres: no SEO text for this title
        const chapters = await ask<{ id: number; page_count?: number }[]>(s, `/api/manga/${id}/chapters/list`);
        if (!chapters) return chapters;
        const first = chapters.find((c) => c.page_count !== 0);
        if (!first) return null;
        m = (await ask<{ manga?: Manga }>(s, `/api/uploads/${first.id}/images`))?.manga;
        if (!m) return undefined;
      }
      if (!!m.is_adult !== adult) return null;
      // The picture is /_media/... (on the domain of the website): the SEO tags need the whole address.
      const image = m.is_blurworthy && !adult ? undefined : m.photo?.startsWith("/") ? `https://${s.site.host}${m.photo}` : m.photo;
      return { id, name: nameOf(m), text: "", image, genres: m.genres ?? [], date: "", type: "ComicSeries", similar: [] };
    },
  };
}
const CMS_MANGA: Record<string, Catalog> = { manga: cmsMangaOf(false), manga_adult: cmsMangaOf(true) };

// MangaBaka: the normal manga catalog (all-ages content_rating: safe + suggestive). The same fields as
// src/catalog/mangabaka.ts of the manga templates (one answer for the two).
type MbTitle = { language?: string; title?: string; is_primary?: boolean; traits?: string[] };
type MbTag = { name?: string; content_rating?: string };
type MbSeries = {
  id: number; titles?: MbTitle[]; description?: string | null; cover?: { x250?: string; x350?: string; raw?: string; url_template?: string };
  content_rating?: string; state?: string; type?: string; status?: string; total_chapters?: number | null;
  rating?: number | null; genres?: string[]; tags?: MbTag[]; published?: { start_date?: string | null };
};
const mbName = (m: MbSeries) => {
  const titles = (m.titles ?? []).filter((t) => t && t.title);
  return (titles.find((t) => String(t.language || "").toLowerCase().startsWith("en"))?.title
    || titles.find((t) => /ja-Latn|romaji/i.test(String(t.language || "")))?.title
    || titles.find((t) => t.is_primary)?.title
    || titles[0]?.title || `Manga ${m.id}`).trim();
};
const mbAllowed = (m: MbSeries) => ["safe", "suggestive"].includes(String(m.content_rating || "").toLowerCase())
  && !(m.tags ?? []).some((t) => /^(loli|lolicon|shota|shotacon)$/i.test(String(t.name || "").trim()))
  && !/\b(loli|lolicon|shota|shotacon)\b/i.test(mbName(m));
function mangabakaManga(): Catalog {
  const ask = <T,>(s: Source, path: string, params: Record<string, string | string[]> = {}) => keyed<T>(s, "mangabaka", path, params);
  return {
    name: "mangabaka",
    async links(s, page) {
      const found = await ask<{ data?: MbSeries[] }>(s, "/v2/series/search", {
        content_rating: ["safe", "suggestive"], page: String(page), limit: "40", sort_by: "popularity_desc",
      });
      return [...new Map((found?.data ?? []).filter(mbAllowed).map((m) => [String(m.id), { id: String(m.id), name: mbName(m) }])).values()];
    },
    async title(s, id) {
      const found = await ask<{ data?: MbSeries }>(s, `/v2/series/${id}`, { schema: "full" });
      const m = found?.data;
      if (!m) return found === null ? null : undefined;
      if (!mbAllowed(m)) return null;
      const cover = m.cover?.x350 || m.cover?.x250 || m.cover?.raw || "";
      return {
        id, name: mbName(m), text: plain(m.description || ""), image: cover || undefined,
        genres: (m.tags ?? []).map((t) => String(t.name || "")).filter(Boolean).slice(0, 12),
        date: String(m.published?.start_date || "").slice(0, 10), type: "ComicSeries", similar: [],
      };
    },
  };
}
const MANGABAKA_MANGA = mangabakaManga();

const CATALOGS: Record<string, Catalog> = {
  manga: aniListOf("MANGA", false), manga_adult: aniListOf("MANGA", true), anime_adult: aniListOf("ANIME", true),
  comics: comicsOf(false), comics_adult: comicsOf(true), adult: videos,
};
/** The manga templates: MangaBaka when the website has its API link, else cms_manga_api, else AniList. */
const catalogOf = (s: Source) =>
  (s.site.category === "manga" && keyedOf(s.catalogs, "mangabaka") && MANGABAKA_MANGA)
  || (keyedOf(s.catalogs, "cms_manga_api") && CMS_MANGA[s.site.category]) || CATALOGS[s.site.category];
export const hasTitles = (site: Site) => site.category in CATALOGS;

// --- The pages ----------------------------------------------------------------------------------------------------------
const hidden = (site: Site, catalog: string, id: string) => (site.hidden ?? []).some((h) => h.catalog === catalog && h.id === id);
const list = (links: Link[]) => `<ul>${links.map((l) => `<li><a href="/title/${l.id}">${escape(l.name)}</a></li>`).join("")}</ul>`;

async function linksOf(s: Source, page = 1) {
  const catalog = catalogOf(s);
  return (await catalog.links(s, page).catch(() => [])).filter((l) => l.name && !hidden(s.site, ...sourceOf(catalog.name, l.id)));
}
export const titlePaths = async (s: Source) =>
  [...new Set((await Promise.all([linksOf(s, 1), linksOf(s, 2)])).flat().map((l) => `/title/${l.id}`))];

/** The SEO data of one address. A number: the status of the page (404, 410). */
export async function titlesPage(s: Source, path: string, noindex: (path: string) => boolean): Promise<PageInfo | number> {
  const { site } = s;
  const catalog = catalogOf(s);
  const t = wordsFor(site.language);
  if (path === "/") {
    return {
      title: site.name, description: clip(site.description, 160), canonical: "/",
      jsonLd: [{
        "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: `https://${site.host}/`,
        potentialAction: { "@type": "SearchAction", target: `https://${site.host}/search?q={query}`, "query-input": "required name=query" },
      }],
      content: `<h1>${escape(site.name)}</h1><p>${escape(site.description)}</p>${list((await linksOf(s)).slice(0, 40))}`,
    };
  }
  const [, id, unit] = path.match(/^\/title\/([^/]+)(?:\/([^/]+))?$/) ?? [];
  if (!id) return otherPage(site, path, noindex(path));
  if (!(catalog === videos ? /^(pa-)?\d{1,12}$/ : /^\d{1,12}$/).test(id)) return 404;
  if (hidden(site, ...sourceOf(catalog.name, id))) return 410;
  const found = await catalog.title(s, id).catch(() => undefined);
  const canonical = `/title/${id}`;
  if (found === undefined) return otherPage(site, canonical, !!unit); // no catalog now: the browser loads the title
  if (!found) return 404;
  const url = `https://${site.host}${canonical}`;
  const similar = found.similar.filter((l) => l.name && !hidden(site, catalog.name, l.id));
  return {
    title: `${found.name} | ${site.name}`, description: clip(found.text || found.name, 160), canonical, image: found.image,
    noindex: !!unit, // the reader and the player have no content of their own yet
    jsonLd: unit ? [] : [
      { "@context": "https://schema.org", "@type": found.type, name: found.name, url, ...(found.text ? { description: clip(found.text, 300) } : {}),
        ...(found.image ? { image: found.image } : {}), ...(found.genres.length ? { genre: found.genres } : {}),
        ...(found.date ? { [found.type === "CreativeWork" ? "datePublished" : "startDate"]: found.date } : {}) },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: `https://${site.host}/` },
        { "@type": "ListItem", position: 2, name: found.name, item: url }] },
    ],
    content: `<h1>${escape(found.name)}</h1><p>${escape(found.text)}</p>`
      + (found.genres.length ? `<p>${escape(t.genres)}: ${escape(found.genres.join(", "))}</p>` : "")
      + (similar.length ? `<h2>${escape(t.recommended)}</h2>${list(similar)}` : ""),
  };
}
