// The catalogs of the API links (most need a secret key: TMDB, Comic Vine, ...), for the browsers: /_catalog/<format>/<path>.
// The CMS puts the keys in the secret CATALOGS at deploy. The Worker adds the key; the browser never receives it.
// Only the paths that the templates use, only for the pages of the same domain: this is not an open proxy.
import type { Cache } from "./catalog";
import { videoIsPermitted, type Video } from "./safety";

export type Keyed = { format: string; url: string; key?: string };
/** Where the catalogs are: the secret CATALOGS, and the porn_worker (a service binding: no address on the Internet). */
export type Keys = { CATALOGS?: string; PORN_API?: { fetch(request: Request): Promise<Response> }; PORN_API_KEY?: string };
type Rule = {
  paths: RegExp; params: RegExp; seconds?: (path: string) => number;
  sign(url: URL, headers: Record<string, string>, key: string): void;
  /** The answer to give (and to keep). null: "not found". undefined: an error, not kept. */
  check?(data: any, path: string): unknown;
};
const HOUR = 3600;
const base64 = (text: string) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

const RULES: Record<string, Rule> = {
  tmdb: {
    paths: /^\/(genre\/(movie|tv)\/list|trending\/(all|movie|tv)\/week|search\/(multi|movie|tv)|discover\/(movie|tv)|(movie|tv)\/\d{1,9}|tv\/\d{1,9}\/season\/\d{1,3})$/,
    params: /^(language|page|query|include_adult|sort_by|append_to_response|include_image_language|(with|without)_[a-z_]+(\.[gl]te)?|(primary_release_date|first_air_date|vote_average|vote_count)\.[gl]te)$/,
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
  // The porn_worker of this Cloudflare account (CMS/core/porn_worker.js): the catalog and the streams of the ADULT templates.
  porn: {
    paths: /^\/(videos(\/xh-[A-Za-z0-9]{1,20})?|(channels|performers)(\/[A-Za-z0-9][\w-]{0,79})?|tags)$/,
    params: /^(q|tag|sort|page|letter)$/,
    // The links of the streams stop after some hours: the page of a video is kept for a short time.
    seconds: (path) => (path === "/tags" ? 24 * HOUR : path.startsWith("/videos/") ? HOUR / 2 : HOUR),
    sign: (_url, headers, key) => { headers["X-Porn-Key"] = key; },
    // The rule "no title about minors" (safety.ts), one more time: a blocked video never leaves the Worker.
    check(data) {
      const good = (list: Video[] | undefined) => list?.filter(videoIsPermitted);
      if (!data || (data.id && !videoIsPermitted(data))) return null;
      return {
        ...data, ...(data.items && { items: good(data.items) }), ...(data.related && { related: good(data.related) }),
        ...(data.videos && { videos: { ...data.videos, items: good(data.videos.items) } }),
      };
    },
  },
};
const secondsOf = (path: string) => (path.startsWith("/genre/") ? 24 * HOUR : HOUR);

const answer = (body: string, status: number, seconds: number) => new Response(body, {
  status, headers: { "Content-Type": "application/json", "Cache-Control": seconds ? `public, max-age=${seconds}` : "no-store" },
});
const refuse = (status: number, reason: string) => answer(JSON.stringify({ error: reason }), status, 0);

export function keyedOf(keys: Keys, format: string): Keyed | null {
  if (format === "porn") return keys.PORN_API ? { format, url: "https://porn-worker.internal", key: keys.PORN_API_KEY } : null;
  try {
    const found = (JSON.parse(keys.CATALOGS || "[]") as Keyed[]).find((k) => k.format === format && k.url);
    return found ?? null;
  } catch {
    return null;
  }
}

/** One answer of a catalog, from the shared cache when possible. The key is never in the answer or in the cache. */
export async function askCatalog(keys: Keys, format: string, path: string, asked: URLSearchParams, cache: Cache): Promise<Response> {
  const rule = RULES[format];
  const link = keyedOf(keys, format);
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
  const failed = async (status: number, reason: string) => (await cache.old?.(key)) ?? refuse(status, reason);
  try {
    const init = { headers, signal: AbortSignal.timeout(format === "porn" ? 25_000 : 15_000) };
    const found = format === "porn" ? await keys.PORN_API!.fetch(new Request(url, init)) : await fetch(url.toString(), init);
    if (found.status === 404) return refuse(404, "not found");
    if (!found.ok) return await failed(found.status === 429 ? 429 : 502, `the catalog returned ${found.status}`);
    const data = await found.json();
    const good = rule.check ? rule.check(data, path) : data;
    if (good === null) return refuse(404, "not found");
    if (good === undefined) return await failed(502, "the catalog refused the request");
    const response = answer(JSON.stringify(good), 200, (rule.seconds ?? secondsOf)(path));
    await cache.put(key, response.clone());
    return response;
  } catch {
    return failed(502, "the catalog does not answer");
  }
}

/** The request of a browser: GET, and only from a page of this domain. */
export function handleCatalog(request: Request, url: URL, keys: Keys, cache: Cache): Promise<Response> | Response {
  const site = request.headers.get("Sec-Fetch-Site");
  const same = site ? site === "same-origin" : (request.headers.get("Referer") ?? "").startsWith(`${url.protocol}//${url.host}/`);
  if (request.method !== "GET" || !same) return refuse(403, "not permitted");
  const [, format, path] = url.pathname.match(/^\/_catalog\/([a-z]+)(\/.*)?$/) ?? [];
  return askCatalog(keys, format ?? "", path || "/", url.searchParams, cache);
}
