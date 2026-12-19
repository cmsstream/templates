// The SEO pages of the Movies / TV templates (category "movies"): TMDB through keyed.ts, with the same cache as the browsers.
//   /title/movie-27205, /title/tv-1396   the one page of all titles (/title/_)
import type { Site } from "../../kit/cms";
import { wordsFor } from "../../kit/text";
import { plain, type Cache } from "./catalog";
import { askCatalog } from "./keyed";
import { otherPage, type PageInfo } from "./page";

type Raw = {
  id: number; media_type?: string; title?: string; name?: string; overview?: string; poster_path?: string | null; backdrop_path?: string | null;
  release_date?: string; first_air_date?: string; genres?: { name: string }[]; adult?: boolean; number_of_episodes?: number;
  vote_average?: number; vote_count?: number; recommendations?: { results?: Raw[] };
};
type Kind = "movie" | "tv";
export type Movies = { site: Site; catalogs?: string; cache: Cache };

const escape = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const clip = (text: string, max: number) => (text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text);
const nameOf = (r: Raw) => r.title || r.name || "";
const picture = (path: string | null | undefined, size: string) =>
  path ? (path.startsWith("http") ? path : `https://image.tmdb.org/t/p/${size}${path}`) : undefined;
export const isMovies = (site: Site) => site.category === "movies";
const hidden = (site: Site, id: string) => (site.hidden ?? []).some((h) => h.catalog === "tmdb" && h.id === id);

/** The data; null: TMDB has no such item; undefined: the catalog did not answer. */
async function ask<T>({ catalogs, cache, site }: Movies, path: string, params: Record<string, string> = {}): Promise<T | null | undefined> {
  const found = await askCatalog(catalogs, "tmdb", path, new URLSearchParams({ language: site.language, ...params }), cache);
  if (found.status === 404) return (await found.json() as { error?: string }).error === "not found" ? null : undefined;
  return found.ok ? (await found.json()) as T : undefined;
}

type Link = { id: string; name: string };
const linksOf = (site: Site, rows: Raw[] | undefined, kind?: Kind): Link[] =>
  (rows ?? []).flatMap((r) => {
    const k = r.media_type ?? kind;
    const id = `${k}-${r.id}`;
    return (k === "movie" || k === "tv") && !r.adult && nameOf(r) && !hidden(site, id) ? [{ id, name: nameOf(r) }] : [];
  });
const list = (links: Link[]) => `<ul>${links.map((l) => `<li><a href="/title/${l.id}">${escape(l.name)}</a></li>`).join("")}</ul>`;

async function popular(m: Movies, kind: Kind, page = 1): Promise<Link[]> {
  const found = await ask<{ results: Raw[] }>(m, `/discover/${kind}`, { page: String(page), include_adult: "false", sort_by: "popularity.desc" });
  return linksOf(m.site, found?.results, kind);
}

export async function movieLinks(m: Movies): Promise<string[]> {
  const pages = await Promise.all([popular(m, "movie"), popular(m, "movie", 2), popular(m, "tv"), popular(m, "tv", 2)]);
  return ["/browse/films", "/browse/series", "/new", ...new Set(pages.flat().map((l) => `/title/${l.id}`))];
}

async function titlePage(m: Movies, id: string): Promise<PageInfo | number> {
  const [, kind, number] = id.match(/^(movie|tv)-(\d{1,9})$/) ?? [];
  if (!kind) return 404;
  const { site } = m;
  if (hidden(site, id)) return 410;
  // The same question as the browser (src/catalog/tmdb.ts of the template): one answer in the cache for the two.
  const r = await ask<Raw>(m, `/${kind}/${number}`, {
    append_to_response: "credits,recommendations,videos,images,external_ids", include_image_language: `${site.language},en,null` });
  const path = `/title/${id}`;
  if (r === undefined) return otherPage(site, path, false); // no catalog now: the browser loads the title
  if (!r || r.adult) return 404;
  const t = wordsFor(site.language);
  const name = nameOf(r);
  const text = plain(r.overview);
  const image = picture(r.backdrop_path, "w1280") ?? picture(r.poster_path, "w500");
  const date = r.release_date || r.first_air_date || "";
  const genres = (r.genres ?? []).map((g) => g.name);
  const url = `https://${site.host}${path}`;
  const similar = linksOf(site, r.recommendations?.results, kind as Kind).slice(0, 12);
  return {
    title: `${name} | ${site.name}`, description: clip(text || name, 160), canonical: path, image,
    jsonLd: [
      { "@context": "https://schema.org", "@type": kind === "tv" ? "TVSeries" : "Movie", name, url,
        ...(text ? { description: clip(text, 300) } : {}), ...(image ? { image } : {}), ...(genres.length ? { genre: genres } : {}),
        ...(date ? { [kind === "tv" ? "startDate" : "datePublished"]: date } : {}),
        ...(kind === "tv" && r.number_of_episodes ? { numberOfEpisodes: r.number_of_episodes } : {}) },
      { "@context": "https://schema.org", "@type": "BreadcrumbList", itemListElement: [
        { "@type": "ListItem", position: 1, name: site.name, item: `https://${site.host}/` }, { "@type": "ListItem", position: 2, name, item: url }] },
    ],
    content: `<h1>${escape(name)}</h1><p>${escape(text)}</p>`
      + (genres.length ? `<p>${escape(t.genres)}: ${escape(genres.join(", "))}</p>` : "")
      + (similar.length ? `<h2>${escape(t.recommended)}</h2>${list(similar)}` : ""),
  };
}

/** The SEO data of one address. A number: the status of the page (404, 410). */
export async function moviesPage(m: Movies, path: string, noindex: (path: string) => boolean): Promise<PageInfo | number> {
  const { site } = m;
  const t = wordsFor(site.language);
  if (path === "/") {
    const [films, series] = await Promise.all([popular(m, "movie"), popular(m, "tv")]);
    return {
      title: site.name, description: clip(site.description, 160), canonical: "/",
      jsonLd: [{
        "@context": "https://schema.org", "@type": "WebSite", name: site.name, url: `https://${site.host}/`,
        potentialAction: { "@type": "SearchAction", target: `https://${site.host}/search?q={query}`, "query-input": "required name=query" },
      }],
      content: `<h1>${escape(site.name)}</h1><p>${escape(site.description)}</p>${list([...films, ...series])}`,
    };
  }
  const title = path.match(/^\/title\/([^/]+)(\/watch)?$/);
  if (title) {
    const found = await titlePage(m, title[1]);
    if (typeof found === "number" || !title[2]) return found;
    return { ...found, title: `${t.watch}: ${found.title}`, noindex: true, jsonLd: [] }; // the player: no video yet
  }
  const browse = path.match(/^\/browse\/(films|series)$/);
  if (browse) {
    const films = browse[1] === "films";
    const links = await popular(m, films ? "movie" : "tv");
    const word = films ? t.typeMovie : t.typeTv;
    return { ...otherPage(site, path, false), title: `${word} | ${site.name}`, content: `<h1>${escape(word)}</h1>${list(links)}` };
  }
  return otherPage(site, path, noindex(path));
}
