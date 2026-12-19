// The Worker of a static template (ADR-002). One Worker serves all the websites of one template version: the CMS
// sends each domain of these websites to it (a Cloudflare route). The files of the template are its static assets.
//   /api/country        the country of the visitor (ads for some countries)
//   /_anilist           the AniList requests of the browsers, through one shared cache
//   /_catalog/<format>  the catalogs that need a key (TMDB, OMDb): the Worker adds the key (keyed.ts)
//   /robots.txt, /sitemap.xml   for this domain
//   /anime/<id>         the one page of all titles (/anime/_); /title/<id> for the Movies templates (movies.ts)
//   HTML pages          the settings of the website (window.__SITE__), its style on <html>, the SEO tags and the main
//                       text and links of the page (Google reads them first, then the app starts)
import type { Site } from "../../kit/cms";
import { cachedAniList, CATALOG_SECONDS, popular, titleOf, type Cache } from "./catalog";
import { handleCatalog } from "./keyed";
import { isMovies, movieLinks, moviesPage } from "./movies";
import { episodePage, homePage, otherPage, robotsTxt, sitemapXml, titlePage, writePage, type PageInfo } from "./page";

export type Env = {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
  CMS_URL: string; // the CMS (public settings of each domain)
  CMS_WORKER_KEY?: string; // from the CMS at deploy: the Worker asks AniList through the CMS
  CATALOGS?: string; // from the CMS at deploy (secret): [{format, url, key}] of the catalogs that need a key
};

/** AniList refuses requests from Cloudflare Workers ("manually blocked"). With the key of the CMS, the Worker asks
 *  AniList through the CMS (on Railway). Without it (tests, a deploy by hand), AniList directly. */
const aniListVia = (env: Env): typeof fetch | undefined => env.CMS_WORKER_KEY
  ? ((_url: RequestInfo | URL, init?: RequestInit) => fetch(`${env.CMS_URL.replace(/\/+$/, "")}/api/catalog/public/anilist`, {
      ...init, headers: { ...(init?.headers as Record<string, string>), "X-Worker-Key": env.CMS_WORKER_KEY! },
    })) as typeof fetch
  : undefined;
type Context = { waitUntil(promise: Promise<unknown>): void };

const SITE_SECONDS = 300; // the settings of a website: 5 minutes (the same as the CMS answer)
const PAGE_SECONDS = 300;
const NO_INDEX = ["/search", "/me", "/report"];

function cacheOf(): Cache {
  return (globalThis as unknown as { caches: { default: Cache } }).caches.default;
}

/** The public settings of a domain (CMS), kept 5 minutes. null: no online website has this domain. */
export async function siteOf(host: string, env: Env, cache: Cache): Promise<Site | null> {
  const key = `https://settings.cache/${host}`;
  const saved = await cache.match(key);
  const answer = saved ?? await fetch(`${env.CMS_URL.replace(/\/+$/, "")}/api/catalog/public/site?site=${encodeURIComponent(host)}`);
  if (answer.status === 404) return null;
  if (!answer.ok) throw new Error(`CMS ${answer.status}`);
  const text = await answer.clone().text();
  if (!saved) {
    await cache.put(key, new Response(text, { headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${SITE_SECONDS}` } }));
  }
  return JSON.parse(text) as Site;
}

/** The address of the exported file for an address of the website. */
export function assetPath(path: string): string {
  // /anime/<id> and /anime/<slug>-<id>: one page for all titles. The same for its data files (__next.*).
  const title = path.match(/^\/anime\/(?!watch(?:\/|$)|_(?:\/|$))[^/]+(\/.*)?$/);
  if (title) path = `/anime/_${title[1] ?? ""}`;
  const movie = path.match(/^\/title\/(?!_(?:\/|$))[^/]+(\/.*)?$/);
  if (movie) path = `/title/_${movie[1] ?? ""}`;
  // The data files of the app: the browser asks "__next.a.b.__PAGE__.txt", the export has "__next.a/b/__PAGE__.txt".
  return path.replace(/\/__next\.([^/]+)\.txt$/, (whole, name: string) => {
    const parts = name.split(".");
    if (parts.length < 3 && !(parts.length === 2 && name.startsWith("!"))) return whole; // __next._tree.txt; "!": a route group
    return `/__next.${parts[0]}/${parts.slice(1).join("/")}.txt`;
  });
}

const noIndex = (path: string) => NO_INDEX.some((p) => path === p || path.startsWith(`${p}/`));
const isTitlePath = (path: string) => /^\/anime\/(?!watch(?:\/|$)|_(?:\/|$))[^/]+\/?$/.test(path);
const titleId = (path: string) => Number(path.match(/(\d+)\/?$/)?.[1]);

function hiddenTitle(site: Site, id: number) {
  return (site.search?.hidden ?? []).includes(id) || (site.hidden ?? []).some((h) => h.catalog === "anilist" && h.id === String(id));
}

async function pageInfo(site: Site, url: URL, cache: Cache, ask?: typeof fetch, catalogs?: string): Promise<PageInfo | number> {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (isMovies(site)) return moviesPage({ site, catalogs, cache }, path, noIndex);
  const catalog = site.search?.api === "anilist";
  if (path === "/") return homePage(site, catalog ? await popular(1, 30, site.age_group === "18", cache, ask) : []);
  if (isTitlePath(path)) {
    const id = titleId(path);
    if (!id || !catalog) return 404;
    if (hiddenTitle(site, id)) return 410;
    const title = await titleOf(id, cache, ask);
    if (title === undefined) return otherPage(site, path, false); // no catalog now: the browser loads the title
    if (!title || (title.isAdult && site.age_group !== "18")) return 404;
    return titlePage(site, title);
  }
  if (path === "/anime/watch") {
    const id = Number(url.searchParams.get("anime"));
    const episode = Number(url.searchParams.get("ep")) || 1;
    if (!id || !catalog) return otherPage(site, path, true);
    if (hiddenTitle(site, id)) return 410;
    const title = await titleOf(id, cache, ask);
    return title ? episodePage(site, title, episode) : otherPage(site, path, true);
  }
  return otherPage(site, path, noIndex(path));
}

const text = (body: string, type: string, seconds: number, status = 200) =>
  new Response(body, { status, headers: { "Content-Type": type, "Cache-Control": `public, max-age=${seconds}` } });

export async function handle(request: Request, env: Env, ctx: Context, cache: Cache = cacheOf()): Promise<Response> {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path === "/api/country") {
    const country = (request as Request & { cf?: { country?: string } }).cf?.country ?? "";
    return new Response(JSON.stringify({ country }), { headers: { "Content-Type": "application/json", "Cache-Control": "private, max-age=3600" } });
  }

  if (path === "/_anilist") {
    // Only the pages of this domain, small requests: this is not an open AniList proxy.
    const from = request.headers.get("Origin") || request.headers.get("Referer") || "";
    const length = Number(request.headers.get("Content-Length") || 0);
    if (request.method !== "POST" || !from.startsWith(`${url.protocol}//${url.host}`) || length > 10_000) {
      return new Response("Not permitted", { status: 403 });
    }
    const body = await request.text();
    if (body.length > 10_000) return new Response("Not permitted", { status: 403 });
    return cachedAniList(body, cache, aniListVia(env));
  }

  if (path.startsWith("/_catalog/")) return handleCatalog(request, url, env.CATALOGS, cache);

  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });

  // Files of the app (JavaScript, CSS, fonts, images, data files): the same for all websites.
  const asset = assetPath(path);
  if (asset.startsWith("/_next/") || /\.[a-z0-9]+$/i.test(asset) && !asset.endsWith(".html") && path !== "/robots.txt" && path !== "/sitemap.xml") {
    const file = new URL(asset, url);
    file.search = "";
    return env.ASSETS.fetch(new Request(file.toString(), request));
  }

  let site: Site | null;
  try {
    site = await siteOf(url.hostname, env, cache);
  } catch {
    return text("The website does not answer. Try again in a few minutes.", "text/plain; charset=utf-8", 0, 503);
  }
  if (!site) return text("This website is not online.", "text/plain; charset=utf-8", 60, 404);

  if (path === "/robots.txt") return text(robotsTxt(site), "text/plain; charset=utf-8", SITE_SECONDS);
  if (path === "/sitemap.xml") {
    const titles = site.search?.api === "anilist"
      ? (await Promise.all([1, 2].map((p) => popular(p, 50, site!.age_group === "18", cache, aniListVia(env))))).flat()
        .filter((t) => !hiddenTitle(site!, t.id))
      : [];
    const more = isMovies(site) ? await movieLinks({ site, catalogs: env.CATALOGS, cache }) : [];
    return text(sitemapXml(site, titles, more), "application/xml; charset=utf-8", CATALOG_SECONDS);
  }

  // An HTML page: from the cache of this domain and address, or written now.
  const key = `https://pages.cache/${url.host}${url.pathname}${url.search}`;
  const saved = await cache.match(key);
  if (saved) return saved;
  const info = await pageInfo(site, url, cache, aniListVia(env), env.CATALOGS);
  let page = typeof info === "number" ? null : await env.ASSETS.fetch(new URL(asset, url).toString());
  // An address that the app does not have: the 404 page of the app, with status 404.
  const status = typeof info === "number" ? info : page!.status === 404 ? 404 : 200;
  if (status !== 200) page = await env.ASSETS.fetch(new URL("/404", url).toString());
  const html = await page!.text();
  const written = writePage(html, site, status === 200 && typeof info !== "number" ? info : otherPage(site, url.pathname, true));
  const response = new Response(written, {
    status, headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": `public, max-age=${status === 200 ? PAGE_SECONDS : 60}` },
  });
  if (status === 200) ctx.waitUntil(cache.put(key, response.clone()));
  return response;
}

export default { fetch: (request: Request, env: Env, ctx: Context) => handle(request, env, ctx) };
