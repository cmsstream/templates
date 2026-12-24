// The provider — one service of the VPS for every website, with one module for each kind of media:
//   movie_finder/   /movie/{tmdbId}, /series/{tmdbId}/{season}/{episode}   embeds + direct movie/TV streams
//   anime_finder/   /anime/{anilistId}/{episode}?audio=sub|dub            embeds + direct anime streams
//   hentai_finder/  /anime-adult/{anilistId}/{episode}                    direct adult anime streams
//   manga_finder/   /manga/image, /manga/harvest, /manga/status           manga pictures (clearance cookie, disk cache)
// Every module has its own folder, its own tests and its own error handling: a failure of one does not stop the others.
// GET /health is open and shows the modules; the video routes and the manga routes answer only their key.
//
// Video routes (Authorization: Bearer <PROVIDER_KEY>):
//   GET /movie/{tmdbId}?imdb=tt…[&direct=1]
//   GET /series/{tmdbId}/{season}/{episode}?imdb=tt…[&direct=1]      (/tv/… and the /api/… prefix work too)
//   GET /anime/{anilistId}/{episode}?audio=sub|dub[&direct=1]
//     → { status, kind, embeds: [{ server, url, language }], streams: [...], trace: [...] } (+ cmsId, audio, intro, outro)
//   GET /anime-adult/{anilistId}/{episode}[&direct=1|0]   (also /hentai/... and the /api/... prefix)
//     → { status, kind: "anime_adult", embeds: [], streams: [...], trace: [...] }   (direct=0: the embeds of movie_finder)
//   GET /anime/{anilistId}/episodes                     the episode numbers of the sources (AniList has none)
//   GET /anime-adult/{anilistId}/episodes               the episode numbers of the sources (AniList has none)
//     Embeds are local URL builders (instant). The direct streams run only with direct=1: the browser tries the embeds
//     first and asks direct=1 when all of them failed.
// Manga routes (X-Media-Key: <MANGA_MEDIA_KEY>): see manga_finder/index.mjs.
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { pathToFileURL } from "node:url";
import { createAnimeFinder } from "./anime_finder/index.mjs";
import { createHentaiFinder } from "./hentai_finder/index.mjs";
import { createMangaFinder } from "./manga_finder/index.mjs";
import { createMangaProvider } from "./manga_provider/index.mjs";
import { createMovieFinder } from "./movie_finder/index.mjs";

const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "*",
};
const positive = (text, max = 9) => (new RegExp(`^\\d{1,${max}}$`).test(String(text)) && Number(text) > 0 ? Number(text) : 0);
const message = (error) => (error instanceof Error ? error.message : String(error));
const empty = (extra = {}) => ({ status: "error", embeds: [], streams: [], trace: [], ...extra });
const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
};

/**
 * find(question) → { streams, trace }      movieStreams() of movie_finder/providers.ts (a fake in the tests).
 * key                                        PROVIDER_KEY (Bearer of the video routes).
 * mangaKey                                   MANGA_MEDIA_KEY (X-Media-Key of the manga routes; key by default).
 * anime / adult / manga                      options of the modules (a fake anime engine, a fake adult finder, a test cache…).
 */
export function createProvider({
  find,
  key,
  mangaKey = key,
  cacheSeconds = 600,
  log = () => {},
  anime = {},
  adult = {},
  manga = {},
  mangaProvider = {},
} = {}) {
  const movieFinder = createMovieFinder({ find, cacheSeconds, log });
  const animeFinder = createAnimeFinder({ cacheSeconds, log, ...anime });
  const adultFinder = createHentaiFinder({ cacheSeconds, log, ...adult });
  const mangaFinder = createMangaFinder({ key: mangaKey, log, ...manga });
  const mangaSource = createMangaProvider({ key: mangaKey, log, ...mangaProvider });

  return async function handle(request, response) {
    const send = (status, body) => {
      response.writeHead(status, headers);
      response.end(JSON.stringify(body));
    };
    const url = new URL(request.url || "/", "http://provider.local");
    if (request.method === "OPTIONS") {
      response.writeHead(204, CORS);
      return response.end();
    }
    if (url.pathname === "/health") {
      response.writeHead(200, headers);
      return response.end(JSON.stringify({ ok: true, modules: { movie_finder: "ok", anime_finder: "ok", hentai_finder: "ok", manga_finder: "ok" } }));
    }
    // The manga routes have their own key (X-Media-Key: the CMS relay sends it):
    // /manga/chapters, /manga/pages, /manga/sources (new provider) and /manga/image, /manga/harvest, /manga/status.
    if (url.pathname === "/manga" || url.pathname.startsWith("/manga/")) {
      if (await mangaSource.handle(request, response, url)) return;
      return mangaFinder.handle(request, response, url);
    }
    if (request.method !== "GET" && request.method !== "HEAD") return send(405, empty({ error: "method not allowed" }));
    const token = String(request.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!key || !token || !same(token, key)) return send(403, empty({ error: "not permitted" }));

    const path = url.pathname.replace(/\/+$/, "") || "/";
    const clean = path.startsWith("/api/") ? path.slice(4) : path;
    const direct = url.searchParams.get("direct") === "1";
    const imdb = (url.searchParams.get("imdb") || "").trim();
    let match;
    try {
      // --- Anime episode list: /anime/{anilistId}/episodes (also /api/anime/...) ---
      if ((match = clean.match(/^\/anime\/([^/]+)\/episodes$/))) {
        const anilistId = positive(match[1]);
        if (!anilistId) return send(400, empty({ error: "bad anilistId" }));
        const answer = await animeFinder.episodes(anilistId);
        log(`anime_finder episodes ${anilistId} → ${answer.episodes.length} episode(s)`);
        return send(200, answer);
      }
      // --- Anime: /anime/{anilistId}/{episode}?audio=sub|dub[&direct=1] (also /api/anime/...) ---
      if ((match = clean.match(/^\/anime\/([^/]+)\/([^/]+)$/))) {
        const anilistId = positive(match[1]);
        const episode = positive(match[2], 5);
        if (!anilistId || !episode) return send(400, empty({ error: "bad anilistId or episode" }));
        const audio = url.searchParams.get("audio") === "dub" ? "dub" : "sub";
        const answer = await animeFinder.answer({ kind: "anime", anilistId, episode, audio }, { direct });
        log(`anime_finder ${anilistId}:${episode}:${audio}${direct ? " direct" : ""} → ${answer.streams.length} stream(s), ${answer.embeds.length} embed(s)`);
        return send(200, answer);
      }
      // --- Adult anime episode list: /anime-adult/{anilistId}/episodes (also /hentai/... and /api/...) ---
      if ((match = clean.match(/^\/(?:anime-adult|hentai)\/([^/]+)\/episodes$/))) {
        const anilistId = positive(match[1]);
        if (!anilistId) return send(400, empty({ error: "bad anilistId" }));
        const answer = await adultFinder.episodes(anilistId);
        log(`hentai_finder episodes ${anilistId} -> ${answer.episodes.length} episode(s)`);
        return send(200, answer);
      }
      // --- Adult anime: /anime-adult/{anilistId}/{episode}[&direct=1] (also /hentai/... and /api/...) ---
      if ((match = clean.match(/^\/(?:anime-adult|hentai)\/([^/]+)\/([^/]+)$/))) {
        const anilistId = positive(match[1]);
        const episode = positive(match[2], 5);
        if (!anilistId || !episode) return send(400, empty({ error: "bad anilistId or episode" }));
        const answer = await adultFinder.answer({ kind: "anime_adult", anilistId, episode }, { direct, servers: url.searchParams.get("direct") === "0" });
        log(`hentai_finder ${anilistId}:${episode}${direct ? " direct" : ""} → ${answer.streams.length} stream(s), ${answer.embeds.length} embed(s)`);
        return send(200, answer);
      }
      // --- Movie: /movie/{tmdbId}?imdb=tt…[&direct=1] (also /api/movie/...) ---
      if ((match = clean.match(/^\/movie\/([^/]+)$/))) {
        if (imdb && !/^tt\d{6,9}$/.test(imdb)) return send(400, empty({ error: "bad imdb" }));
        const tmdbId = positive(match[1]);
        if (!tmdbId) return send(400, empty({ error: "bad tmdbId" }));
        const question = { kind: "movie", tmdbId, ...(imdb ? { imdbId: imdb } : {}) };
        const answer = await movieFinder.answer(question, { direct });
        log(`movie_finder movie:${tmdbId}${direct ? " direct" : ""} → ${answer.streams.length} stream(s), ${answer.embeds.length} embed(s)`);
        return send(200, answer);
      }
      // --- Series: /series/{tmdbId}/{season}/{episode}?imdb=tt…[&direct=1] (/tv/… and /api/… too) ---
      if ((match = clean.match(/^\/(?:series|tv)\/([^/]+)\/([^/]+)\/([^/]+)$/))) {
        if (imdb && !/^tt\d{6,9}$/.test(imdb)) return send(400, empty({ error: "bad imdb" }));
        const tmdbId = positive(match[1]);
        const season = positive(match[2], 4);
        const episode = positive(match[3], 5);
        if (!tmdbId || !season || !episode) return send(400, empty({ error: "bad tmdbId, season or episode" }));
        const question = { kind: "tv", tmdbId, season, episode, ...(imdb ? { imdbId: imdb } : {}) };
        const answer = await movieFinder.answer(question, { direct });
        log(`movie_finder tv:${tmdbId}:${season}:${episode}${direct ? " direct" : ""} → ${answer.streams.length} stream(s), ${answer.embeds.length} embed(s)`);
        return send(200, answer);
      }
      return send(404, empty({ error: "not found" }));
    } catch (error) {
      log(`error ${path}: ${message(error)}`);
      if (!response.headersSent) return send(500, empty({ error: message(error) }));
      response.destroy();
    }
  };
}

// --- The server (not when the tests import this file) ---------------------------------------------------------------------
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const key = process.env.PROVIDER_KEY || "";
  if (!key) {
    console.error("PROVIDER_KEY is necessary: the key of the API links in the CMS (Authorization: Bearer …).");
    process.exit(1);
  }
  // providers.mjs = movie_finder/providers.ts bundled (esbuild; see Dockerfile and README.md).
  const { movieStreams } = await import("./movie_finder/providers.mjs");
  const port = Number(process.env.PORT || 8792);
  const provider = createProvider({
    find: (question) => movieStreams(question),
    key,
    mangaKey: process.env.MANGA_MEDIA_KEY || process.env.MEDIA_KEY || key,
    cacheSeconds: Number(process.env.CACHE_SECONDS || 600),
    anime: { tmdbKey: process.env.TMDB_KEY || "" },
    adult: { sourceTimeoutMs: Number(process.env.HENTAI_PROVIDER_TIMEOUT_MS || 14_000), tmdbKey: process.env.TMDB_KEY || "" },
    manga: {
      apiBase: process.env.MANGA_API_BASE || "https://mangadot.net",
      cacheDir: process.env.CACHE_DIR || "/data/cache",
      cacheMaxMb: Number(process.env.CACHE_MAX_MB || 8000),
      cookieMaxAge: Number(process.env.COOKIE_MAX_AGE || 1500),
      cooldown: Number(process.env.HARVEST_COOLDOWN || 8),
      proxy: process.env.MANGA_PROXY || "",
    },
    log: (line) => console.log(new Date().toISOString(), line),
  });
  createServer((request, response) => {
    provider(request, response).catch((error) => {
      if (!response.headersSent) {
        response.writeHead(500, headers);
        response.end(JSON.stringify({ status: "error", error: message(error), embeds: [], streams: [], trace: [] }));
      } else {
        response.destroy();
      }
    });
  }).listen(port, "0.0.0.0", () => console.log(`provider on :${port}`));
}
