// The catalogs of the API links (most need a secret key: TMDB, Comic Vine, ...), for the browsers: /_catalog/<format>/<path>.
// The CMS puts the keys in the secret CATALOGS at deploy. The Worker adds the key; the browser never receives it.
// Only the paths that the templates use, only for the pages of the same domain: this is not an open proxy.
import type { Cache } from "./catalog";
import { isBlocked, mangaIsPermitted, videoIsPermitted, type Video } from "./safety";

export type Keyed = { name?: string; format: string; url: string; key?: string };
/** The CMS relay (public_manga in CMS/core/api.py), for the catalogs that refuse Cloudflare Workers. */
export type Relay = { url: string; key: string };
type Rule = {
  paths: RegExp; params: RegExp; seconds?: (path: string) => number;
  sign(url: URL, headers: Record<string, string>, key: string): void;
  /** Ask through the CMS relay (when the Worker has CMS_WORKER_KEY) instead of the API itself. */
  relay?: boolean;
  /** The answer to give (and to keep). null: "not found". undefined: an error, not kept. base: the address of the API link. */
  check?(data: any, path: string, base: string): unknown;
};
const HOUR = 3600;
const base64 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));
const BROWSER_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
/** The pictures of cms_manga_api on this domain (handleMedia): the API's /chapters/... are behind a Cloudflare Managed
 *  Challenge (an <img> cannot pass it) and its /uploads/... refuse the hotlink of .jpg/.png (Referer check). */
export const MEDIA_PATH = "/_media";
const MEDIA_PATHS = /^\/(?:chapters|uploads)\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:webp|jpe?g|png)$/;
const MEDIA_SECONDS = 7 * 24 * HOUR;

const RULES: Record<string, Rule> = {
  tmdb: {
    // The last two lines: for the JavaScript of the blog posts.
    paths: new RegExp("^/(genre/(movie|tv)/list|trending/(all|movie|tv)/week|search/(multi|movie|tv)|discover/(movie|tv)|(movie|tv)/\\d{1,9}|tv/\\d{1,9}/season/\\d{1,3}"
      + "|trending/(all|movie|tv)/day|(movie|tv)/(popular|top_rated)|movie/(now_playing|upcoming)|tv/(airing_today|on_the_air)"
      + "|(movie|tv)/\\d{1,9}/(videos|images|credits|similar|recommendations|watch/providers))$"),
    params: /^(language|page|query|region|year|primary_release_year|first_air_date_year|include_adult|sort_by|append_to_response|include_image_language|(with|without)_[a-z_]+(\.[gl]te)?|(primary_release_date|first_air_date|vote_average|vote_count)\.[gl]te)$/,
    sign(url, headers, key) {
      if (/\/(search|discover)\//.test(url.pathname)) url.searchParams.set("include_adult", "false");
      headers.Authorization = `Bearer ${key}`;
    },
  },
  omdb: { paths: /^\/$/, params: /^i$/, sign: (url, _headers, key) => url.searchParams.set("apikey", key), seconds: () => 24 * HOUR },
  mal: {
    paths: /^\/(anime|manga)\/\d{1,9}$/, params: /^fields$/, seconds: () => 6 * HOUR,
    sign: (_url, headers, key) => { headers["X-MAL-CLIENT-ID"] = key; },
  },
  mangadex: {
    paths: /^\/manga(\/[0-9a-f-]{36}\/feed)?$/, params: /^(limit|title|contentRating\[\]|translatedLanguage\[\]|order\[chapter\])$/,
    sign: () => undefined, // no key
  },
  mangabaka: {
    // Public catalog (no key). A descriptive User-Agent; the API has no browser-challenge for it.
    paths: /^\/(?:v2\/series\/search|v2\/series\/\d{1,9}|v2\/series\/\d{1,9}\/similar|v1\/tags)$/,
    params: /^(q|type|type_not|status|status_not|content_rating|not_content_rating|tag|tag_not|tag_mode|original_language|available_language|rating_lower|chapters_lower|published_start_date_lower|published_start_date_upper|sort_by|schema|with_ignore_content_rating_count|page|limit|publisher_id)$/,
    seconds: (path) => (path === "/v2/series/search" ? HOUR : path === "/v1/tags" ? 24 * HOUR : 7 * 24 * HOUR),
    sign: (_url, headers) => { headers["User-Agent"] = "ScoplitManga/1.0 (contact: cmsstream9@gmail.com)"; },
  },
  comicvine: {
    paths: /^\/((volumes|issues|publishers|characters)|(volume|issue|publisher)\/40\d\d-\d{1,9})\/$/,
    params: /^(format|field_list|limit|offset|filter|sort)$/, seconds: (path) => (path.startsWith("/publisher") ? 24 : 6) * HOUR,
    sign: (url, _headers, key) => url.searchParams.set("api_key", key),
    // Comic Vine answers 200 also for a wrong key or too many requests: only a good answer (1) or "not found" (101) is kept.
    check: (data) => (data?.status_code === 1 || data?.status_code === 101 ? data : undefined),
  },
  metron: {
    paths: /^\/issue\/(\d{1,9}\/)?$/, params: /^cv_id$/, seconds: () => 24 * HOUR,
    sign: (_url, headers, key) => { headers.Authorization = `Basic ${base64(key)}`; }, // key: user:password
  },
  adultembed: {
    paths: /^\/(v1\/(search|videos\/\d{1,12}(\/related)?|performers\/[\w-]{1,80})|taxonomy\/(tags|performers|studios)\/)$/,
    params: /^(query|orientation|tags|performers|studios|sort|page|per_page|limit|search|starts_with)$/,
    seconds: (path) => (path === "/taxonomy/tags/" ? 24 * HOUR : HOUR),
    sign: (_url, headers, key) => { if (key) headers["X-API-Key"] = key; },
    // The rule "no title about minors" (safety.ts): a blocked video never leaves the Worker.
    check(data, path) {
      const fits = (x: Video) => (path.startsWith("/taxonomy/") ? !isBlocked([x.name], []) : videoIsPermitted(x));
      if (Array.isArray(data?.results)) return { ...data, results: data.results.filter(fits) };
      return data && !fits(data) ? null : data;
    },
  },
  pornapi: {
    paths: /^\/videos(\/\d{1,12})?$/,
    params: /^(q|tag|channel|actor|orderby|order|page|per_page)$/,
    seconds: (path) => (path === "/videos" ? 6 : 24) * HOUR, // the free plan has 35,000 requests each month
    sign: (_url, headers, key) => { headers.Authorization = `Bearer ${key}`; },
    check(data) {
      if (Array.isArray(data?.items)) return { ...data, items: data.items.filter(videoIsPermitted) };
      return data && !videoIsPermitted(data) ? null : data;
    },
  },
  cms_manga_api: {
    paths: /^\/(api\/manga\/section(\/latest-updates)?|api\/manga\/\d{1,9}\/chapters\/list|api\/uploads\/\d{1,12}\/images|view-all\/latest-updates\.data)$/,
    params: /^(page|limit|adult|id|range|_routes)$/, // no key (the API link has none)
    relay: true, // Cloudflare refuses the Workers themselves (403 HTML page): the CMS asks, with the key of the Workers
    // Without the key of the CMS (tests, a deploy by hand), ask the API with the headers of the website's own browser
    // fetch (a same-origin JSON fetch of Chrome).
    sign(url, headers) {
      headers["User-Agent"] = BROWSER_UA;
      headers["Accept"] = "application/json, text/plain, */*";
      headers["Accept-Language"] = "en-US,en;q=0.9";
      headers["Referer"] = `${url.origin}/`;
      headers["Sec-Fetch-Site"] = "same-origin";
      headers["Sec-Fetch-Mode"] = "cors";
      headers["Sec-Fetch-Dest"] = "empty";
    },
    seconds: (path) => (path.startsWith("/view-all/") ? 24 * HOUR : path === "/api/manga/section" ? HOUR / 2 : HOUR / 6),
    // The pictures have relative addresses: the browser asks them to this domain (/_media/..., handleMedia), which asks
    // the CMS relay and the media service of the VPS (the API host challenges the pictures).
    check(data, path, base) {
      const picture = (address: unknown) => (typeof address === "string" && address.startsWith("/") ? `${MEDIA_PATH}${address}` : address);
      const titles = (all: any[]) => all.filter(mangaIsPermitted).map((m) => ({ ...m, photo: picture(m.photo) }));
      if (path.endsWith("/chapters/list")) { // long lists: only the fields that the templates read
        return !Array.isArray(data) ? undefined : data.map(({ id, chapter_number, volume_number, chapter_title, language, page_count, date_added }) =>
          ({ id, chapter_number, volume_number, chapter_title, language, page_count, date_added }));
      }
      if (path.startsWith("/view-all/")) return Array.isArray(data) ? data : undefined;
      if (Array.isArray(data?.manga_list)) return { ...data, manga_list: titles(data.manga_list) };
      if (Array.isArray(data?.items)) return { ...data, items: titles(data.items) };
      if (!Array.isArray(data?.images)) return undefined;
      return { manga: data.manga && { ...data.manga, photo: picture(data.manga.photo) }, images: data.images.map((i: any) => ({ url: picture(i.url), w: i.w, h: i.h })) };
    },
  },
};
const secondsOf = (path: string) => (path.startsWith("/genre/") ? 24 * HOUR : HOUR);

const answer = (body: string, status: number, seconds: number) => new Response(body, {
  status, headers: { "Content-Type": "application/json", "Cache-Control": seconds ? `public, max-age=${seconds}` : "no-store" },
});
const refuse = (status: number, reason: string) => answer(JSON.stringify({ error: reason }), status, 0);

export function keyedOf(catalogs: string | undefined, format: string): Keyed | null {
  try {
    const found = (JSON.parse(catalogs || "[]") as Keyed[]).find((k) => k.format === format && k.url);
    return found ?? null;
  } catch {
    return null;
  }
}

/** One line in the log of the Worker (Cloudflare → the Worker → Observability → Live) for each call to an API: the path before
 *  the key is added, the status and the start of the answer. An answer from the cache makes no call, thus no line. */
function logCall(link: Keyed, asked: string, started: number, status: number | string, found?: Response, body = "") {
  const start = (link.key ? body.replaceAll(link.key, "***") : body).slice(0, 500);
  console.log(JSON.stringify({
    api: link.format, asked, status, ms: Date.now() - started, type: found?.headers.get("Content-Type") ?? "",
    challenge: found?.headers.get("cf-mitigated") === "challenge" || /<title>(Just a moment|Attention Required)/i.test(start), size: body.length,
    answer: start,
  }));
}

/** One answer of a catalog, from the shared cache when possible. The key is never in the answer or in the cache. */
export async function askCatalog(catalogs: string | undefined, format: string, path: string, asked: URLSearchParams, cache: Cache, relay?: Relay): Promise<Response> {
  const rule = RULES[format];
  const link = keyedOf(catalogs, format);
  if (!rule || !link) return refuse(404, "no catalog");
  const params = [...asked].filter(([name]) => rule.params.test(name)).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const search = new URLSearchParams(params);
  if (!rule.paths.test(path) || search.toString().length > 4000) return refuse(403, "not permitted");
  const key = `https://keyed.cache/${format}${path}?${search}`;
  const saved = await cache.match(key);
  if (saved) return saved;
  const url = new URL(`${link.url.replace(/\/+$/, "")}${path}?${search}`);
  const headers: Record<string, string> = { Accept: "application/json", "User-Agent": "cms-template" };
  rule.sign(url, headers, link.key ?? "");
  // A catalog that refuses Cloudflare Workers: with the key of the CMS, ask through the CMS relay (public_manga).
  let target = url.toString(), sent = headers;
  if (rule.relay && relay) {
    const query = new URLSearchParams({ path, ...(link.name ? { name: link.name } : {}) });
    for (const [name, value] of search) query.set(name, value);
    target = `${relay.url.replace(/\/+$/, "")}/api/catalog/public/manga?${query}`;
    sent = { Accept: "application/json", "X-Worker-Key": relay.key };
  }
  const failed = async (status: number, reason: string) => (await cache.old?.(key)) ?? refuse(status, reason);
  const started = Date.now(), question = `${path}${search.size ? `?${search}` : ""}`;
  try {
    const found = await fetch(target, { headers: sent, signal: AbortSignal.timeout(15_000) });
    const body = await found.text();
    logCall(link, question, started, found.status, found, body);
    if (found.status === 404) return refuse(404, "not found");
    if (!found.ok) return await failed(found.status === 429 ? 429 : 502, `the catalog returned ${found.status}`);
    const data = JSON.parse(body);
    const good = rule.check ? rule.check(data, path, link.url.replace(/\/+$/, "")) : data;
    if (good === null) return refuse(404, "not found");
    if (good === undefined) return await failed(502, "the catalog refused the request");
    const response = answer(JSON.stringify(good), 200, (rule.seconds ?? secondsOf)(path));
    await cache.put(key, response.clone());
    return response;
  } catch (error) {
    logCall(link, question, started, error instanceof Error ? error.name : "error"); // TimeoutError, or SyntaxError: not JSON
    return failed(502, "the catalog does not answer");
  }
}

/** The request of a browser: GET, and only from a page of this domain. */
export function handleCatalog(request: Request, url: URL, catalogs: string | undefined, cache: Cache, relay?: Relay): Promise<Response> | Response {
  const site = request.headers.get("Sec-Fetch-Site");
  const same = site ? site === "same-origin" : (request.headers.get("Referer") ?? "").startsWith(`${url.protocol}//${url.host}/`);
  if (request.method !== "GET" || !same) return refuse(403, "not permitted");
  const [, format, path] = url.pathname.match(/^\/_catalog\/([a-z_]+)(\/.*)?$/) ?? [];
  return askCatalog(catalogs, format ?? "", path || "/", url.searchParams, cache, relay);
}

/** A picture of cms_manga_api on this domain: /_media/chapters/... or /_media/uploads/... (covers).
 *  With the key of the CMS: through the CMS relay (public_manga_image -> the media service of the VPS, which keeps the
 *  Cloudflare clearance cookie). Without it (tests, a deploy by hand): directly from the API link. Kept in the cache of
 *  Cloudflare for 7 days (the names of the pictures do not change). */
export async function handleMedia(request: Request, url: URL, catalogs: string | undefined, cache: Cache, relay?: Relay): Promise<Response> {
  const site = request.headers.get("Sec-Fetch-Site");
  const same = site ? site === "same-origin" : (request.headers.get("Referer") ?? "").startsWith(`${url.protocol}//${url.host}/`);
  if (request.method !== "GET" || !same) return refuse(403, "not permitted");
  const path = url.pathname.slice(MEDIA_PATH.length);
  if (path.includes("..") || !MEDIA_PATHS.test(path)) return refuse(403, "not permitted");
  const key = `https://media.cache${path}`;
  const saved = await cache.match(key);
  if (saved) return saved;
  const link = keyedOf(catalogs, "cms_manga_api");
  if (!link) return refuse(404, "no catalog");
  let found: Response;
  try {
    if (relay) {
      const question = new URLSearchParams({ path });
      found = await fetch(`${relay.url.replace(/\/+$/, "")}/api/catalog/public/manga-image?${question}`, {
        headers: { Accept: "image/*", "X-Worker-Key": relay.key }, signal: AbortSignal.timeout(30_000),
      });
    } else {
      found = await fetch(`${link.url.replace(/\/+$/, "")}${path}`, { signal: AbortSignal.timeout(30_000) });
    }
  } catch {
    return refuse(502, "the media does not answer");
  }
  const type = found.headers.get("Content-Type") ?? "";
  if (!found.ok || !type.startsWith("image/")) return refuse(found.status === 404 ? 404 : 502, "the media refused the picture");
  const response = new Response(found.body, {
    status: 200, headers: { "Content-Type": type, "Cache-Control": `public, max-age=${MEDIA_SECONDS}` },
  });
  await cache.put(key, response.clone());
  return response;
}

/** The manga provider of one website: /_manga/chapters, /_manga/pages, /_manga/sources.
 *  The browser asks this domain; the CMS relay (public_manga_provider) asks the VPS provider with its key.
 *  Answers are kept 10 min (chapters) / 3 min (pages). */
const MANGA_PARAMS: Record<string, RegExp> = {
  chapters: /^(source|anilist|mangaupdates|mal|title|lang|rating)$/,
  pages: /^(source|chapter)$/,
  sources: /^$/,
};
export async function handleMangaProvider(request: Request, url: URL, cache: Cache, relay?: Relay): Promise<Response> {
  const site = request.headers.get("Sec-Fetch-Site");
  const same = site ? site === "same-origin" : (request.headers.get("Referer") ?? "").startsWith(`${url.protocol}//${url.host}/`);
  if (request.method !== "GET" || !same) return refuse(403, "not permitted");
  const route = url.pathname.slice("/_manga/".length);
  const allowed = MANGA_PARAMS[route];
  if (!allowed) return refuse(404, "not found");
  const params = [...url.searchParams].filter(([name]) => allowed.test(name));
  if (params.length !== [...url.searchParams].length) return refuse(403, "not permitted");
  const query = new URLSearchParams(params.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));
  const key = `https://manga-provider.cache/${route}?${query}`;
  const saved = await cache.match(key);
  if (saved) return saved;
  if (!relay) return refuse(503, "the manga provider is not configured");
  const question = new URLSearchParams(query);
  question.set("route", route);
  let found: Response;
  try {
    found = await fetch(`${relay.url.replace(/\/+$/, "")}/api/catalog/public/manga-provider?${question}`, {
      headers: { Accept: "application/json", "X-Worker-Key": relay.key }, signal: AbortSignal.timeout(30_000),
    });
  } catch {
    return refuse(502, "the manga provider does not answer");
  }
  if (!found.ok) return refuse(502, `the manga provider returned ${found.status}`);
  const text = await found.text();
  try {
    JSON.parse(text);
  } catch {
    return refuse(502, "the manga provider returned no JSON");
  }
  const response = new Response(text, {
    status: 200,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": `public, max-age=${route === "pages" ? 180 : 600}` },
  });
  await cache.put(key, response.clone());
  return response;
}
