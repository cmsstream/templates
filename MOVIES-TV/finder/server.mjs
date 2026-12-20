// The movie finder — the "kitsune_replica" of the MOVIES-TV templates. TMDB title → streams, from kit/movie-providers.ts.
//
//   GET /health
//   GET /watch/movie/{tmdbId}?imdb=tt…                       → { status, streams: [{ url, type, server, quality, language, headers, subtitles, origin }], trace }
//   GET /watch/tv/{tmdbId}/{season}/{episode}?imdb=tt…
//
// Authorization: Bearer <FINDER_KEY> (the key of the "Movie replica" API link in the CMS). The video proxy Worker of
// each website asks it with the key of that link (REPLICA_URL / REPLICA_KEY) and signs the /proxy links itself.
// Sources and answers are kept CACHE_SECONDS (default 600) in memory; the same question at the same time is asked once.
import { createServer } from "node:http";
import { timingSafeEqual } from "node:crypto";
import { pathToFileURL } from "node:url";

const headers = { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" };
const positive = (text, max = 9) => (new RegExp(`^\\d{1,${max}}$`).test(String(text)) && Number(text) > 0 ? Number(text) : 0);
const same = (left, right) => {
  const a = Buffer.from(String(left));
  const b = Buffer.from(String(right));
  return a.length === b.length && timingSafeEqual(a, b);
};
const message = (error) => (error instanceof Error ? error.message : String(error));

/** The handler: find(question) → { streams, trace } (movieStreams of kit/movie-providers.ts, or a fake in the tests). */
export function createFinder({ find, key, cacheSeconds = 600, log = () => {} }) {
  const cache = new Map();
  const inflight = new Map();

  async function streamsFor(question, routeKey) {
    const saved = cache.get(routeKey);
    if (saved && saved.until > Date.now()) return saved.answer;
    if (inflight.has(routeKey)) return inflight.get(routeKey);
    const work = (async () => {
      const found = await find(question);
      const answer = {
        status: "ok",
        streams: Array.isArray(found?.streams) ? found.streams : [],
        trace: (Array.isArray(found?.trace) ? found.trace : []).map(({ provider, step, status, ms, note }) => ({ provider, step, status, ms, note })),
      };
      if (cache.size > 500) cache.clear();
      cache.set(routeKey, { until: Date.now() + cacheSeconds * 1000, answer });
      return answer;
    })().finally(() => inflight.delete(routeKey));
    inflight.set(routeKey, work);
    return work;
  }

  return async function handle(request, response) {
    const send = (status, body) => {
      response.writeHead(status, headers);
      response.end(JSON.stringify(body));
    };
    const url = new URL(request.url || "/", "http://finder.local");
    if (request.method !== "GET") return send(405, { status: "error", error: "method not allowed", streams: [], trace: [] });
    if (url.pathname === "/health") return send(200, { ok: true });
    const token = String(request.headers.authorization || "").replace(/^Bearer\s+/i, "");
    if (!key || !token || !same(token, key)) return send(403, { status: "error", error: "not permitted", streams: [], trace: [] });

    const imdb = (url.searchParams.get("imdb") || "").trim();
    if (imdb && !/^tt\d{6,9}$/.test(imdb)) return send(400, { status: "error", error: "bad imdb", streams: [], trace: [] });
    let question, routeKey;
    let match = url.pathname.match(/^\/watch\/movie\/([^/]+)\/?$/);
    if (match) {
      const tmdbId = positive(match[1]);
      if (!tmdbId) return send(400, { status: "error", error: "bad tmdbId", streams: [], trace: [] });
      question = { kind: "movie", tmdbId, ...(imdb ? { imdbId: imdb } : {}) };
      routeKey = `movie:${tmdbId}`;
    } else if ((match = url.pathname.match(/^\/watch\/tv\/([^/]+)\/([^/]+)\/([^/]+)\/?$/))) {
      const tmdbId = positive(match[1]);
      const season = positive(match[2], 4);
      const episode = positive(match[3], 5);
      if (!tmdbId || !season || !episode) return send(400, { status: "error", error: "bad tmdbId, season or episode", streams: [], trace: [] });
      question = { kind: "tv", tmdbId, season, episode, ...(imdb ? { imdbId: imdb } : {}) };
      routeKey = `tv:${tmdbId}:${season}:${episode}`;
    } else {
      return send(404, { status: "error", error: "not found", streams: [], trace: [] });
    }
    try {
      const answer = await streamsFor(question, `${routeKey}${imdb ? `:${imdb}` : ""}`);
      log(`${routeKey} → ${answer.streams.length} stream(s)`);
      return send(200, answer);
    } catch (error) {
      log(`${routeKey} → error: ${message(error)}`);
      return send(500, { status: "error", error: message(error), streams: [], trace: [] });
    }
  };
}

// --- The server (not when the tests import this file) ---------------------------------------------------------------------
const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const key = process.env.FINDER_KEY || "";
  if (!key) {
    console.error("FINDER_KEY is necessary: the key of the \"Movie replica\" API link in the CMS (Authorization: Bearer …).");
    process.exit(1);
  }
  // providers.mjs = kit/movie-providers.ts bundled (esbuild; see Dockerfile and README.md).
  const { movieStreams } = await import("./providers.mjs");
  const port = Number(process.env.PORT || 8791);
  const finder = createFinder({
    find: (question) => movieStreams(question),
    key,
    cacheSeconds: Number(process.env.CACHE_SECONDS || 600),
    log: (line) => console.log(new Date().toISOString(), line),
  });
  createServer((request, response) => {
    finder(request, response).catch((error) => {
      response.writeHead(500, headers);
      response.end(JSON.stringify({ status: "error", error: message(error), streams: [], trace: [] }));
    });
  }).listen(port, "0.0.0.0", () => console.log(`movie finder on :${port}`));
}
