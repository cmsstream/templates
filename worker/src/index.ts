// The Worker of a static template (ADR-002). One Worker serves all the websites of one template version: the CMS
// sends each domain of these websites to it (a Cloudflare route). The files of the template are its static assets.
//   /api/country        the country of the visitor (ads for some countries)
//   /_anilist           the AniList requests of the browsers, through one shared cache
//   /_catalog/<format>  the catalogs of the API links (TMDB, Comic Vine, ...): the Worker adds the key (keyed.ts)
//   /<never_block>/...  the ads for the visitors with an ad blocker who accepted them (neverblock.ts)
//   /robots.txt, /sitemap.xml   for this domain
//   /manifest.webmanifest       the website as an app on the home screen (app.ts)
//   /anime/<id>         the one page of all titles (/anime/_); /title/<id> for the other templates (movies.ts,
//                       titles.ts)
//   blogs               all the pages (blog.ts)
//   HTML pages          the settings of the website (window.__SITE__), its style on <html>, the SEO tags and the main
//                       text and links of the page (Google reads them first, then the app starts)
import type { Site } from "../../kit/cms";
import { MANIFEST, iconPath, manifest } from "./app";
import { blogResponse, indexNowProof, isBlog } from "./blog";
import { NORMAL_TITLES, cachedAniList, CATALOG_SECONDS, popular, titleOf, type Cache } from "./catalog";
import { handleCatalog, handleMangaProvider, handleMedia, type Relay } from "./keyed";
import { isMovies, movieLinks, moviesPage } from "./movies";
import { hasTitles, titlePaths, titlesPage } from "./titles";
import { neverBlock } from "./neverblock";
import { sharedCache } from "./redis";
import { forBrowser, pageKey } from "./version";
import { episodePage, homePage, otherPage, robotsTxt, sitemapXml, titlePage, writePage, type PageInfo } from "./page";

export type Env = {
  ASSETS: { fetch(request: Request | string): Promise<Response> };
  CMS_URL: string; // the CMS (public settings of each domain)
  CMS_WORKER_KEY?: string; // from the CMS at deploy: the Worker asks AniList through the CMS
  CATALOGS?: string; // from the CMS at deploy (secret): [{format, url, key}] of the catalogs that need a key
  REDIS?: string; // from the CMS at deploy (secret): {url, key} of the shared cache of all the websites (redis.ts)
};

/** AniList refuses requests from Cloudflare Workers ("manually blocked"). With the key of the CMS, the Worker asks
 *  AniList through the CMS (on Railway). Without it (tests, a deploy by hand), AniList directly. */
const aniListVia = (env: Env): typeof fetch | undefined => env.CMS_WORKER_KEY
  ? ((_url: RequestInfo | URL, init?: RequestInit) => fetch(`${env.CMS_URL.replace(/\/+$/, "")}/api/catalog/public/anilist`, {
      ...init, headers: { ...(init?.headers as Record<string, string>), "X-Worker-Key": env.CMS_WORKER_KEY! },
    })) as typeof fetch
  : undefined;
/** cms_manga_api refuses Cloudflare Workers (403 HTML page, even with the headers of a browser). With the key of the
 *  CMS, the Worker asks through the CMS relay (public_manga), like AniList. Without it (tests, a deploy by hand),
 *  the Worker asks the API directly. */
const mangaRelayOf = (env: Env): Relay | undefined =>
  env.CMS_WORKER_KEY && env.CMS_URL ? { url: env.CMS_URL, key: env.CMS_WORKER_KEY } : undefined;
type Context = { waitUntil(promise: Promise<unknown>): void };

const SITE_SECONDS = 300; // the settings of a website: 5 minutes (the same as the CMS answer)
const PAGE_SECONDS = 300;
const NO_INDEX = ["/search", "/me", "/report", "/random"];
// The templates with a catalog of the API links: the pages with one exported file for all the addresses (/genre/_, /title/_/_).
const DYNAMIC = /^\/(title|genre|decade|country|channel|performer|publisher|publishers|year|library)\/([^/]+)(?:\/([^/]+))?((?:\/.*)?)$/;

function cacheOf(): Cache {
  return (globalThis as unknown as { caches: { default: Cache } }).caches.default;
}

/** The public settings of a domain (CMS), kept 5 minutes. null: no online website has this domain. */
export async function siteOf(host: string, env: Env, cache: Cache): Promise<Site | null> {
  const key = `https://settings.cache/${host}`;
  const saved = await cache.match(key);
  let answer: Response, text: string;
  try {
    answer = saved ?? await fetch(`${env.CMS_URL.replace(/\/+$/, "")}/api/catalog/public/site?site=${encodeURIComponent(host)}`, { signal: AbortSignal.timeout(10_000) });
    if (answer.status === 404) return null;
    if (!answer.ok) throw new Error(`CMS ${answer.status}`);
    text = await answer.clone().text();
  } catch (error) { // the CMS does not answer: the last settings of this website, from Redis
    const old = await cache.old?.(key);
    if (old) return await old.json() as Site;
    throw error;
  }
  if (!saved) {
    await cache.put(key, new Response(text, { headers: { "Content-Type": "application/json", "Cache-Control": `public, max-age=${SITE_SECONDS}` } }));
    await cache.backup?.(key, text);
  }
  return JSON.parse(text) as Site;
}

/** The address of the exported file for an address of the website, for the templates with a catalog of the API links.
 *  GitHub builds the data files with flat names (__next.a.b.__PAGE__.txt), and Cloudflare wants $ and @ as %24 and %40. */
export function keyedAssetPath(path: string): string {
  // The app also asks for a whole page as one data file: /title/17.txt is /title/_.txt.
  // A chapter number can have a dot: /title/17/4.2.txt is /title/_/_.txt.
  const page = (path.match(/^([^.]*[^/.])\.txt$/) ?? path.match(/^(\/title\/[^/.]+\/\d+(?:\.\d+)+)\.txt$/))?.[1];
  if (page && DYNAMIC.test(page)) return `${keyedAssetPath(page)}.txt`;
  const isFile = (part: string | undefined) => !!part && part.startsWith("__next.");
  const found = path.match(DYNAMIC);
  if (found && !isFile(found[2])) {
    const [, page, , unit, rest] = found;
    path = `/${page}/_${unit === undefined ? "" : `/${isFile(unit) || unit === "watch" ? unit : "_"}`}${rest}`;
  }
  if (!path.includes("/__next.")) return path;
  try {
    return path.split("/").map((part) => encodeURIComponent(decodeURIComponent(part))).join("/");
  } catch {
    return path;
  }
}

/** The same for the Anime templates. */
export function assetPath(path: string): string {
  // /anime/<id> and /anime/<slug>-<id>: one page for all titles. The same for its data files (__next.*).
  const title = path.match(/^\/anime\/(?!watch(?:\/|$)|_(?:\/|$))[^/]+(\/.*)?$/);
  if (title) path = `/anime/_${title[1] ?? ""}`;
  // The data files of the app: the browser asks "__next.a.b.__PAGE__.txt", the export has "__next.a/b/__PAGE__.txt".
  return path.replace(/\/__next\.([^/]+)\.txt$/, (whole, name: string) => {
    const parts = name.split(".");
    if (parts.length < 3) return whole; // __next._tree.txt, __next.__PAGE__.txt
    return `/__next.${parts[0]}/${parts.slice(1).join("/")}.txt`;
  });
}

/** The names that a file of the Anime templates can have. GitHub (Linux) builds the data files with flat names
 *  (__next.a.b.__PAGE__.txt), Windows with folders (__next.a/b/__PAGE__.txt). The flat name is first: it is the one online.
 *  $ is %24, or Cloudflare answers with a redirect. */
export function assetPaths(path: string): string[] {
  const folders = assetPath(path);
  if (!folders.includes("/__next.")) return [folders];
  const title = path.match(/^\/anime\/(?!watch\/|_\/)[^/]+(\/.*)$/);
  const flat = title ? `/anime/_${title[1]}` : path;
  try {
    const names = [flat, folders].map((name) => name.split("/").map((part) => encodeURIComponent(decodeURIComponent(part))).join("/"));
    return [...new Set(names)];
  } catch {
    return [folders];
  }
}

const noIndex = (path: string) => NO_INDEX.some((p) => path === p || path.startsWith(`${p}/`));
const isTitlePath = (path: string) => /^\/anime\/(?!watch(?:\/|$)|_(?:\/|$))[^/]+\/?$/.test(path);
const titleId = (path: string) => Number(path.match(/(\d+)\/?$/)?.[1]);

function hiddenTitle(site: Site, id: number) {
  return (site.search?.hidden ?? []).includes(id) || (site.hidden ?? []).some((h) => h.catalog === "anilist" && h.id === String(id));
}

async function pageInfo(site: Site, url: URL, cache: Cache, ask?: typeof fetch, catalogs?: string, relay?: Relay): Promise<PageInfo | number> {
  const path = url.pathname.replace(/\/+$/, "") || "/";
  if (isMovies(site)) return moviesPage({ site, catalogs, cache }, path, noIndex);
  if (hasTitles(site)) return titlesPage({ site, catalogs, cache, aniList: ask, relay }, path, noIndex);
  const catalog = site.search?.api === "anilist";
  if (path === "/") return homePage(site, catalog ? await popular(1, 30, site.age_group === "18", cache, ask) : []);
  if (isTitlePath(path)) {
    const id = titleId(path);
    if (!id || !catalog) return 404;
    if (hiddenTitle(site, id)) return 410;
    const title = await titleOf(id, cache, ask);
    if (title === undefined) return otherPage(site, path, false); // no catalog now: the browser loads the title
    if (!title || (title.isAdult && site.age_group !== "18" && !NORMAL_TITLES.includes(title.id))) return 404;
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

export async function handle(request: Request, env: Env, ctx: Context, local: Cache = cacheOf()): Promise<Response> {
  const cache = sharedCache(local, env.REDIS, (work) => ctx.waitUntil(work));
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

  if (path.startsWith("/_catalog/")) return handleCatalog(request, url, env.CATALOGS, cache, mangaRelayOf(env));
  if (path.startsWith("/_media/")) return handleMedia(request, url, env.CATALOGS, cache, mangaRelayOf(env));
  if (path.startsWith("/_manga/")) return handleMangaProvider(request, url, cache, mangaRelayOf(env));

  if (request.method !== "GET" && request.method !== "HEAD") return new Response("Method not allowed", { status: 405 });

  const proof = path.match(/^\/([0-9a-f]{32})\.txt$/)?.[1]; // IndexNow, only for a blog
  if (proof) {
    const blog = await siteOf(url.hostname, env, cache).catch(() => null);
    if (blog && isBlog(blog) && await indexNowProof(blog, proof, env.CMS_URL, cache).catch(() => false)) return text(proof, "text/plain; charset=utf-8", SITE_SECONDS);
  }

  // Files of the app (JavaScript, CSS, fonts, images, data files): the same for all websites.
  // The Anime templates can have a catalog too (MyAnimeList), but their pages are /anime/..., not /title/...
  const keyed = !!env.CATALOGS && !path.startsWith("/anime/");
  const asset = keyed ? keyedAssetPath(path) : assetPath(path);
  if (asset.startsWith("/_next/") || /\.[a-z0-9]+$/i.test(asset) && !asset.endsWith(".html") && path !== "/robots.txt" && path !== "/sitemap.xml" && path !== MANIFEST) {
    let answer: Response | undefined;
    for (const name of keyed ? [asset] : assetPaths(path)) {
      const file = new URL(name, url);
      file.search = "";
      answer = await env.ASSETS.fetch(new Request(file.toString(), request));
      if (answer.status !== 404) break;
    }
    return answer!;
  }

  let site: Site | null;
  try {
    site = await siteOf(url.hostname, env, cache);
  } catch {
    return text("The website does not answer. Try again in a few minutes.", "text/plain; charset=utf-8", 0, 503);
  }
  if (!site) return text("This website is not online.", "text/plain; charset=utf-8", 60, 404);

  if (site.never_block && path.startsWith(`/${site.never_block}/`)) return neverBlock(request, url, site, env.CMS_WORKER_KEY, cache);

  if (path === "/robots.txt") return text(robotsTxt(site), "text/plain; charset=utf-8", SITE_SECONDS);
  if (path === MANIFEST) {
    const icon = iconPath(site);
    const has = !!icon && (await env.ASSETS.fetch(new URL(`${icon}-192.png`, url).toString())).status === 200;
    return text(JSON.stringify(manifest(site, has)), "application/manifest+json; charset=utf-8", SITE_SECONDS);
  }
  if (isBlog(site)) return blogResponse(site, url, env.CMS_URL, cache, ctx, () => env.ASSETS.fetch(new URL("/", url).toString()));
  if (path === "/sitemap.xml") {
    const titles = site.search?.api === "anilist" && !hasTitles(site)
      ? (await Promise.all([1, 2].map((p) => popular(p, 50, site!.age_group === "18", cache, aniListVia(env))))).flat()
        .filter((t) => !hiddenTitle(site!, t.id))
      : [];
    const source = { site, catalogs: env.CATALOGS, cache, aniList: aniListVia(env), relay: mangaRelayOf(env) };
    const more = isMovies(site) ? await movieLinks(source) : hasTitles(site) ? await titlePaths(source) : [];
    return text(sitemapXml(site, titles, more), "application/xml; charset=utf-8", CATALOG_SECONDS);
  }

  // An HTML page: from the cache of this domain and address, or written now.
  const key = pageKey(url);
  const saved = await cache.match(key);
  if (saved) return forBrowser(saved);
  const info = await pageInfo(site, url, cache, aniListVia(env), env.CATALOGS, mangaRelayOf(env));
  let page = typeof info === "number" ? null : await env.ASSETS.fetch(new URL(asset, url).toString());
  // An address that the app does not have: the 404 page of the app, with status 404.
  const status = typeof info === "number" ? info : page!.status === 404 ? 404 : 200;
  if (status !== 200) page = await env.ASSETS.fetch(new URL("/404", url).toString());
  const html = await page!.text();
  const written = writePage(html, site, status === 200 && typeof info !== "number" ? info : otherPage(site, url.pathname, true));
  const response = new Response(written, {
    status, headers: {
      "Content-Type": "text/html; charset=utf-8", "Cache-Control": `public, max-age=${status === 200 ? PAGE_SECONDS : 60}`,
      // The covers and pages of cms_manga_api are on mangadot.net, whose hotlink protection refuses requests with the
      // Referer of another site (403 "error code: 1011" for .jpg and .png). With same-origin, the images of the API
      // get no Referer; the requests of this site (/_catalog, the pages) keep it.
      "Referrer-Policy": "same-origin",
    },
  });
  if (status === 200) ctx.waitUntil(cache.put(key, response.clone()));
  return forBrowser(response);
}

export default { fetch: (request: Request, env: Env, ctx: Context) => handle(request, env, ctx) };
