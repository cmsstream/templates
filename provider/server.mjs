// The provider — one service on the VPS for every website (movies, TV series, anime; manga comes later):
// it replaces the MOVIES-TV movie finder (FINDER_KEY) and the kitsune_replica gateway (REPLICA_KEY), with one key.
//
// New unified routes (Authorization: Bearer <PROVIDER_KEY>):
//   GET /movie/{tmdbId}?imdb=tt…[&direct=1]
//   GET /series/{tmdbId}/{season}/{episode}?imdb=tt…[&direct=1]      (/tv/... and /api/... prefix work too)
//   GET /anime/{anilistId}/{episode}?audio=sub|dub[&direct=1]
//     → { status, kind, embeds: [{ server, url, language }], streams: [...], trace: [...] } (+ cmsId, audio, intro, outro)
//     Embeds are local URL builders (provider/embeds.mjs): instant, no network. The direct streams (our extractors,
//     kit/movie-providers.ts for movies; kitsune_replica for anime) run only with direct=1. The browser tries the
//     embeds first and asks direct=1 when all of them failed.
//
// Legacy routes (the current video proxy Worker and gateway keep working without a change):
//   GET /watch/movie/{tmdbId}, /watch/tv/{tmdbId}/{season}/{episode}   same as /movie, /series with direct=1
//   GET /api/...                                                      kitsune_replica (Bearer; forwarded upstream)
//   GET /api/proxy?...&exp=&sig=                                      signed playlist / segment links of kitsune_replica
//
// GET /health is open. Direct answers are kept CACHE_SECONDS (default 600) in memory; the same question at the same
// time is asked once.
import { createServer } from "node:http";
import { pathToFileURL } from "node:url";
import { PROXY_PATH, createAnime, same } from "./anime.mjs";
import { buildEmbeds } from "./embeds.mjs";

const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "*",
};
const positive = (text, max = 9) => (new RegExp(`^\\d{1,${max}}$`).test(String(text)) && Number(text) > 0 ? Number(text) : 0);
const message = (error) => (error instanceof Error ? error.message : String(error));
const empty = (extra = {}) => ({ status: "error", embeds: [], streams: [], trace: [], ...extra });
const embedTrace = (count) => ({ provider: "embeds", step: "embed", status: "ok", ms: 0, note: `${count} embed(s)` });

function mergeEmbeds(...lists) {
  const seen = new Set();
  const all = [];
  for (const list of lists) {
    for (const item of list || []) {
      if (!item || typeof item.url !== "string" || !item.url.startsWith("https://") || seen.has(item.url)) continue;
      seen.add(item.url);
      all.push(item);
    }
  }
  return all;
}

/**
 * The handler of the provider.
 * find(question) → { streams, trace }      movieStreams() of kit/movie-providers.ts (or a fake in the tests).
 * kitsuneUrl                                KITSUNE_URL (the kitsune container, e.g. http://kitsune:3000).
 * key                                       PROVIDER_KEY (the Bearer key of the CMS API links).
 */
export function createProvider({ find, kitsuneUrl = "", key, cacheSeconds = 600, log = () => {}, fetchImpl } = {}) {
  const anime = createAnime({ upstream: kitsuneUrl, key, fetchImpl, log });
  const cache = new Map();
  const inflight = new Map();

  /** One direct answer in memory: the same question at the same time asks once. */
  async function remembered(cacheKey, work) {
    const saved = cache.get(cacheKey);
    if (saved && saved.until > Date.now()) return saved.answer;
    if (inflight.has(cacheKey)) return inflight.get(cacheKey);
    const run = (async () => {
      const answer = await work();
      if (cache.size > 500) cache.clear();
      cache.set(cacheKey, { until: Date.now() + cacheSeconds * 1000, answer });
      return answer;
    })().finally(() => inflight.delete(cacheKey));
    inflight.set(cacheKey, run);
    return run;
  }

  async function movieAnswer(question, direct, legacy) {
    const embeds = buildEmbeds(question);
    const summary = embedTrace(embeds.length);
    if (!direct) {
      return { status: "ok", kind: question.kind, embeds, streams: [], trace: [summary] };
    }
    const cacheKey = `${question.kind}:${question.tmdbId}${question.kind === "tv" ? `:${question.season}:${question.episode}` : ""}${question.imdbId ? `:${question.imdbId}` : ""}`;
    try {
      const found = await remembered(cacheKey, async () => {
        const answer = await find(question);
        return {
          streams: Array.isArray(answer?.streams) ? answer.streams : [],
          trace: (Array.isArray(answer?.trace) ? answer.trace : []).map(({ provider, step, status, ms, note }) => ({ provider, step, status, ms, note })),
        };
      });
      return { status: "ok", kind: question.kind, embeds, streams: found.streams, trace: [summary, ...found.trace] };
    } catch (error) {
      if (legacy) throw error;
      log(`direct ${cacheKey} → error: ${message(error)}`);
      return {
        status: "ok", kind: question.kind, embeds, streams: [],
        trace: [summary, { provider: "direct", step: "source", status: "error", ms: 0, note: message(error) }],
      };
    }
  }

  async function animeAnswer(question, direct, legacy) {
    const embeds = buildEmbeds(question);
    const summary = embedTrace(embeds.length);
    const base = { status: "ok", kind: "anime", cmsId: question.anilistId, audio: question.audio };
    const none = { start: 0, end: 0 };
    if (!direct) {
      return { ...base, embeds, streams: [], intro: none, outro: none, trace: [summary] };
    }
    const cacheKey = `anime:${question.anilistId}:${question.episode}:${question.audio}`;
    try {
      const found = await remembered(cacheKey, async () => {
        const answer = await anime.watch(question);
        return {
          streams: Array.isArray(answer.streams) ? answer.streams : [],
          embeds: Array.isArray(answer.embeds) ? answer.embeds : [],
          intro: answer.intro || none,
          outro: answer.outro || none,
          trace: Array.isArray(answer.trace) ? answer.trace : [],
        };
      });
      return {
        ...base, embeds: mergeEmbeds(embeds, found.embeds), streams: found.streams,
        intro: found.intro, outro: found.outro, trace: [summary, ...found.trace],
      };
    } catch (error) {
      if (legacy) throw error;
      log(`direct ${cacheKey} → error: ${message(error)}`);
      return {
        ...base, embeds, streams: [], intro: none, outro: none,
        trace: [summary, { provider: "direct", step: "anime", status: "error", ms: 0, note: message(error) }],
      };
    }
  }

  return async function handle(request, response) {
    const send = (status, body) => {
      response.writeHead(status, headers);
      response.end(JSON.stringify(body));
    };
    const raw = request.url || "/";
    const url = new URL(raw, "http://provider.local");
    if (request.method === "OPTIONS") {
      response.writeHead(204, CORS);
      return response.end();
    }
    if (url.pathname === PROXY_PATH) return anime.proxy(request, response, raw);
    if (url.pathname === "/health") {
      response.writeHead(200, headers);
      return response.end(JSON.stringify({ ok: true }));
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
      // --- Anime: /anime/{anilistId}/{episode}?audio=sub|dub[&direct=1] (also /api/anime/...) ---
      if ((match = clean.match(/^\/anime\/([^/]+)\/([^/]+)$/))) {
        const anilistId = positive(match[1]);
        const episode = positive(match[2], 5);
        if (!anilistId || !episode) return send(400, empty({ error: "bad anilistId or episode" }));
        const audio = url.searchParams.get("audio") === "dub" ? "dub" : "sub";
        const answer = await animeAnswer({ kind: "anime", anilistId, episode, audio }, direct, false);
        log(`anime:${anilistId}:${episode}:${audio}${direct ? " direct" : ""} → ${answer.streams.length} stream(s), ${answer.embeds.length} embed(s)`);
        return send(200, answer);
      }
      // --- Movie: /movie/{tmdbId}?imdb=tt…[&direct=1] (also /api/movie/...) ---
      if ((match = clean.match(/^\/movie\/([^/]+)$/))) {
        if (imdb && !/^tt\d{6,9}$/.test(imdb)) return send(400, empty({ error: "bad imdb" }));
        const tmdbId = positive(match[1]);
        if (!tmdbId) return send(400, empty({ error: "bad tmdbId" }));
        const question = { kind: "movie", tmdbId, ...(imdb ? { imdbId: imdb } : {}) };
        const answer = await movieAnswer(question, direct, false);
        log(`movie:${tmdbId}${direct ? " direct" : ""} → ${answer.streams.length} stream(s), ${answer.embeds.length} embed(s)`);
        return send(200, answer);
      }
      // --- Series: /series/{tmdbId}/{season}/{episode}?imdb=tt…[&direct=1] (/tv/... and /api/... too) ---
      if ((match = clean.match(/^\/(?:series|tv)\/([^/]+)\/([^/]+)\/([^/]+)$/))) {
        if (imdb && !/^tt\d{6,9}$/.test(imdb)) return send(400, empty({ error: "bad imdb" }));
        const tmdbId = positive(match[1]);
        const season = positive(match[2], 4);
        const episode = positive(match[3], 5);
        if (!tmdbId || !season || !episode) return send(400, empty({ error: "bad tmdbId, season or episode" }));
        const question = { kind: "tv", tmdbId, season, episode, ...(imdb ? { imdbId: imdb } : {}) };
        const answer = await movieAnswer(question, direct, false);
        log(`tv:${tmdbId}:${season}:${episode}${direct ? " direct" : ""} → ${answer.streams.length} stream(s), ${answer.embeds.length} embed(s)`);
        return send(200, answer);
      }
      // --- Legacy movie finder paths of the current video proxy Worker (direct=1 by default) ---
      if ((match = path.match(/^\/watch\/movie\/([^/]+)$/))) {
        if (imdb && !/^tt\d{6,9}$/.test(imdb)) return send(400, empty({ error: "bad imdb" }));
        const tmdbId = positive(match[1]);
        if (!tmdbId) return send(400, empty({ error: "bad tmdbId" }));
        const question = { kind: "movie", tmdbId, ...(imdb ? { imdbId: imdb } : {}) };
        const answer = await movieAnswer(question, true, true);
        log(`movie:${tmdbId} (legacy) → ${answer.streams.length} stream(s)`);
        return send(200, answer);
      }
      if ((match = path.match(/^\/watch\/tv\/([^/]+)\/([^/]+)\/([^/]+)$/))) {
        if (imdb && !/^tt\d{6,9}$/.test(imdb)) return send(400, empty({ error: "bad imdb" }));
        const tmdbId = positive(match[1]);
        const season = positive(match[2], 4);
        const episode = positive(match[3], 5);
        if (!tmdbId || !season || !episode) return send(400, empty({ error: "bad tmdbId, season or episode" }));
        const question = { kind: "tv", tmdbId, season, episode, ...(imdb ? { imdbId: imdb } : {}) };
        const answer = await movieAnswer(question, true, true);
        log(`tv:${tmdbId}:${season}:${episode} (legacy) → ${answer.streams.length} stream(s)`);
        return send(200, answer);
      }
      // --- Legacy kitsune_replica gateway: /api/... (forwarded to KITSUNE_URL, Bearer checked above) ---
      if (path.startsWith("/api/")) return anime.forward(request, response, raw);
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
  const key = process.env.PROVIDER_KEY || process.env.FINDER_KEY || "";
  if (!key) {
    console.error("PROVIDER_KEY is necessary: the key of the API links in the CMS (Authorization: Bearer …).");
    process.exit(1);
  }
  // providers.mjs = kit/movie-providers.ts bundled (esbuild; see Dockerfile and README.md).
  const { movieStreams } = await import("./providers.mjs");
  const port = Number(process.env.PORT || 8792);
  const provider = createProvider({
    find: (question) => movieStreams(question),
    kitsuneUrl: process.env.KITSUNE_URL || "http://kitsune:3000",
    key,
    cacheSeconds: Number(process.env.CACHE_SECONDS || 600),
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
