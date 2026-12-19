// The catalogs that need a secret key (TMDB, OMDb), for the browsers: /_catalog/<format>/<path>.
// The CMS puts the keys in the secret CATALOGS at deploy. The Worker adds the key; the browser never receives it.
// Only the paths that the templates use, only for the pages of the same domain: this is not an open proxy.
import type { Cache } from "./catalog";

export type Keyed = { format: string; url: string; key?: string };
type Rule = { paths: RegExp; params: RegExp; sign(url: URL, headers: Record<string, string>, key: string): void };

const RULES: Record<string, Rule> = {
  tmdb: {
    paths: /^\/(genre\/(movie|tv)\/list|trending\/(all|movie|tv)\/week|search\/(multi|movie|tv)|discover\/(movie|tv)|(movie|tv)\/\d{1,9}|tv\/\d{1,9}\/season\/\d{1,3})$/,
    params: /^(language|page|query|include_adult|sort_by|append_to_response|include_image_language|(with|without)_[a-z_]+(\.[gl]te)?|(primary_release_date|first_air_date|vote_average|vote_count)\.[gl]te)$/,
    sign(url, headers, key) {
      if (/\/(search|discover)\//.test(url.pathname)) url.searchParams.set("include_adult", "false");
      headers.Authorization = `Bearer ${key}`;
    },
  },
  omdb: { paths: /^\/$/, params: /^i$/, sign: (url, _headers, key) => url.searchParams.set("apikey", key) },
};
const HOUR = 3600;
const secondsOf = (path: string) => (path.startsWith("/genre/") || path === "/" ? 24 * HOUR : HOUR);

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

/** One answer of a catalog, from the shared cache when possible. The key is never in the answer or in the cache. */
export async function askCatalog(catalogs: string | undefined, format: string, path: string, asked: URLSearchParams, cache: Cache): Promise<Response> {
  const rule = RULES[format];
  const link = keyedOf(catalogs, format);
  if (!rule || !link) return refuse(404, "no catalog");
  const params = [...asked].filter(([name]) => rule.params.test(name)).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  const search = new URLSearchParams(params);
  if (!rule.paths.test(path) || search.toString().length > 1500) return refuse(403, "not permitted");
  const key = `https://keyed.cache/${format}${path}?${search}`;
  const saved = await cache.match(key);
  if (saved) return saved;
  const url = new URL(`${link.url.replace(/\/+$/, "")}${path}?${search}`);
  const headers: Record<string, string> = { Accept: "application/json" };
  rule.sign(url, headers, link.key ?? "");
  try {
    const found = await fetch(url.toString(), { headers, signal: AbortSignal.timeout(15_000) });
    if (found.status === 404) return refuse(404, "not found");
    if (!found.ok) return refuse(found.status === 429 ? 429 : 502, `the catalog returned ${found.status}`);
    const response = answer(JSON.stringify(await found.json()), 200, secondsOf(path));
    await cache.put(key, response.clone());
    return response;
  } catch {
    return refuse(502, "the catalog does not answer");
  }
}

/** The request of a browser: GET, and only from a page of this domain. */
export function handleCatalog(request: Request, url: URL, catalogs: string | undefined, cache: Cache): Promise<Response> | Response {
  const site = request.headers.get("Sec-Fetch-Site");
  const same = site ? site === "same-origin" : (request.headers.get("Referer") ?? "").startsWith(`${url.protocol}//${url.host}/`);
  if (request.method !== "GET" || !same) return refuse(403, "not permitted");
  const [, format, path] = url.pathname.match(/^\/_catalog\/([a-z]+)(\/.*)?$/) ?? [];
  return askCatalog(catalogs, format ?? "", path || "/", url.searchParams, cache);
}
