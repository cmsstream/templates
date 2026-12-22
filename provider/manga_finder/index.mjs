// The manga finder module of the provider: the pictures of the manga API (cms_manga_api) for the static templates'
// Workers. The chapter pictures of the manga API are behind a Cloudflare Managed Challenge (an <img> cannot pass it)
// and its covers refuse hotlinks: this module keeps the clearance cookie (headless Chromium harvest, Playwright) and
// fetches the pictures with it from the same address (wreq-js: Chrome TLS), keeps them on disk (LRU).
// The CMS relays the bytes: public_manga_image → MANGA_MEDIA_URL=http://provider:8792/manga, X-Media-Key: MANGA_MEDIA_KEY.
//
//   GET  /manga/image?path=/chapters/...   one picture: disk cache first, else fetched from the API with the cookie
//   POST /manga/harvest                    a new clearance cookie now (headless Chromium)
//   GET  /manga/status                     the state of the cookie and of the cache
// All the routes need the header X-Media-Key (MANGA_MEDIA_KEY). Run ONE process for each VPS: the browser that solves
// the challenge and the fetcher go out with the same address, which the clearance cookie is bound to.
import { timingSafeEqual } from "node:crypto";
import { extname, join } from "node:path";
import { DiskCache } from "./cache.mjs";
import { fetchPicture as fetchPictureWith } from "./fetch.mjs";
import { harvest as harvestWith } from "./harvester.mjs";
import { State } from "./state.mjs";

export const MANGA_PATHS = /^\/(?:chapters|uploads)\/(?:[A-Za-z0-9_-]+\/)*[A-Za-z0-9_-][A-Za-z0-9_.-]*\.(?:webp|jpe?g|png)$/;
const KINDS = { ".webp": "image/webp", ".jpg": "image/jpeg", ".jpeg": "image/jpeg", ".png": "image/png" };
const PICTURE_SECONDS = 7 * 24 * 3600;
const message = (error) => (error instanceof Error ? error.message : String(error));

class HttpError extends Error {
  constructor(status, detail) {
    super(detail);
    this.status = status;
  }
}

const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

/** The answer is a Cloudflare challenge / block page (HTML) or a refusal, not an error of the address. */
const challenged = (status, kind) => [403, 429, 503].includes(status) || String(kind).toLowerCase().includes("text/html");

function sendJson(response, status, body) {
  response.writeHead(status, { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" });
  response.end(JSON.stringify(body));
}

function sendPicture(response, body, path, cache) {
  const kind = KINDS[extname(path).toLowerCase()] || "application/octet-stream";
  response.writeHead(200, {
    "Content-Type": kind,
    "Content-Length": String(body.length),
    "Cache-Control": `public, max-age=${PICTURE_SECONDS}`,
    "X-Media-Cache": cache,
  });
  response.end(body);
}

/**
 * fetchPicture(path, state) → { status, kind, body (Buffer) }   (fetch.mjs, or a fake in the tests)
 * harvest(apiBase, proxy) → { cookies, user_agent, obtained_at, address }   (harvester.mjs, or a fake in the tests)
 */
export function createMangaFinder({
  apiBase = process.env.MANGA_API_BASE || "https://mangadot.net",
  key = process.env.MANGA_MEDIA_KEY || process.env.MEDIA_KEY || "",
  cacheDir = process.env.CACHE_DIR || "/data/cache",
  cacheMaxMb = Number(process.env.CACHE_MAX_MB || 8000),
  cookieMaxAge = Number(process.env.COOKIE_MAX_AGE || 1500),
  cooldown = Number(process.env.HARVEST_COOLDOWN || 8),
  proxy = process.env.MANGA_PROXY || "",
  cache,
  state,
  fetchPicture,
  harvest,
  log = () => {},
} = {}) {
  const base = String(apiBase).replace(/\/+$/, "");
  const disk = cache ?? new DiskCache(cacheDir, cacheMaxMb);
  const saved = state ?? new State(join(cacheDir, "state.json"));
  const getPicture = fetchPicture ?? ((path, current) => fetchPictureWith({ apiBase: base, path, state: current, proxy }));
  const runHarvest = harvest ?? ((api, via) => harvestWith(api, { proxy: via }));

  const locks = new Map();
  let harvestQueue = Promise.resolve();
  let lastAttempt = 0;
  const now = () => Date.now() / 1000;

  const fresh = (current) => !!current && now() - Number(current.obtained_at || 0) < cookieMaxAge;

  /** A fresh clearance cookie: the saved one, else a new one with the browser (one harvest at a time). */
  async function clearance(force = false) {
    const current = await saved.cookie();
    if (fresh(current) && !force) return current;
    const run = harvestQueue.then(async () => {
      const again = await saved.cookie();
      if (fresh(again) && !force) return again;
      if (now() - lastAttempt < cooldown) {
        if (again) return again;
        throw new HttpError(502, "harvest failed recently; try again in a few seconds");
      }
      lastAttempt = now();
      let found;
      try {
        found = await runHarvest(base, proxy);
      } catch (error) {
        throw new HttpError(502, `harvest failed: ${message(error)}`);
      }
      await saved.save(found);
      log(`manga_finder: new clearance cookie (${Object.keys(found.cookies || {}).join(", ") || "none"})`);
      return found;
    });
    harvestQueue = run.then(() => undefined, () => undefined);
    return run;
  }

  async function fetchWithRetry(path) {
    let current = (await saved.cookie()) || {};
    if (current && !fresh(current)) current = {}; // old clearance: the first try without it goes to the browser only if refused
    let status = 0;
    let kind = "";
    for (const attempt of [1, 2]) {
      const found = await getPicture(path, current);
      ({ status, kind } = found);
      if (status === 200 && String(kind).toLowerCase().startsWith("image/")) {
        disk.put(path, found.body);
        return found.body;
      }
      if (attempt === 1 && challenged(status, kind)) {
        current = await clearance(true); // the cookie is old or refused: a new one with the browser
        continue;
      }
      break;
    }
    throw new HttpError(502, `the API returned ${status} (${kind || "no type"})`);
  }

  /** One picture: disk cache, else fetched once (the same picture asked at the same time is fetched once). */
  async function pictureFor(path) {
    const hit = disk.get(path);
    if (hit !== null) return { body: hit, cache: "HIT" };
    if (locks.has(path)) return locks.get(path);
    const work = (async () => {
      const again = disk.get(path);
      if (again !== null) return { body: again, cache: "HIT" };
      return { body: await fetchWithRetry(path), cache: "MISS" };
    })();
    locks.set(path, work);
    try {
      return await work;
    } finally {
      locks.delete(path);
    }
  }

  /** Handles /manga/...: returns true when the path belongs to this module (the response is sent). */
  async function handle(request, response, url) {
    const pathname = url.pathname.replace(/\/+$/, "") || "/";
    if (pathname !== "/manga" && !pathname.startsWith("/manga/")) return false;
    if (request.method === "OPTIONS") {
      response.writeHead(204, { "Access-Control-Allow-Methods": "GET, POST, OPTIONS", "Access-Control-Allow-Headers": "*" });
      response.end();
      return true;
    }
    const route = pathname.slice("/manga".length) || "/";
    const token = String(request.headers["x-media-key"] || "");
    if (!key || !token || !same(token, key)) return sendJson(response, 403, { detail: "not permitted" }), true;
    try {
      if (route === "/image") {
        if (request.method !== "GET") return sendJson(response, 405, { detail: "Method Not Allowed" }), true;
        const path = url.searchParams.get("path");
        if (!path) return sendJson(response, 422, { detail: "path is required" }), true;
        if (path.includes("..") || !MANGA_PATHS.test(path)) return sendJson(response, 403, { detail: "not permitted" }), true;
        const found = await pictureFor(path);
        sendPicture(response, found.body, path, found.cache);
        return true;
      }
      if (route === "/harvest") {
        if (request.method !== "POST") return sendJson(response, 405, { detail: "Method Not Allowed" }), true;
        request.resume();
        const current = await clearance(true);
        sendJson(response, 200, {
          ok: true, obtained_at: current.obtained_at,
          cookies: Object.keys(current.cookies || {}).sort(), user_agent: current.user_agent || "",
        });
        return true;
      }
      if (route === "/status") {
        if (request.method !== "GET") return sendJson(response, 405, { detail: "Method Not Allowed" }), true;
        const current = (await saved.cookie()) || {};
        const present = !!current.cookies && Object.keys(current.cookies).length > 0;
        sendJson(response, 200, {
          ok: true, api: base,
          cookie: {
            present, age: present ? Math.round((now() - Number(current.obtained_at || 0)) * 10) / 10 : null,
            max_age: cookieMaxAge, names: present ? Object.keys(current.cookies).sort() : [],
            user_agent: present ? current.user_agent || "" : "",
          },
          cache: { folder: disk.folder, bytes: disk.size, max_mb: Math.floor(disk.maxBytes / (1024 * 1024)) },
        });
        return true;
      }
      sendJson(response, 404, { detail: "Not Found" });
      return true;
    } catch (error) {
      if (error instanceof HttpError) return sendJson(response, error.status, { detail: error.message }), true;
      log(`manga_finder error ${route}: ${message(error)}`);
      return sendJson(response, 500, { detail: message(error) }), true;
    }
  }

  return { handle, clearance, pictureFor };
}
