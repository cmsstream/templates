// The anime finder module of the provider: one episode of an AniList title → embeds + direct streams.
//   embeds: embeds.mjs (AniSrc, then MegaPlay and VidNest when they have the episode: one short check, remembered)
//   then the servers of the movie websites for the same title on TMDB (movie-servers.mjs)
//   direct streams: sources/ (the in-process anime site providers and extractors):
//     /episodes/{anilistId} → the providers that have the episode → the first ones that answer (3 at the same time).
//     The streams are normalized like the movie streams (url, type, server, quality, language, headers, subtitles,
//     origin), so the video proxy Worker signs both the same way. Asked only with direct=1.
// Answers of the direct sources are kept CACHE_SECONDS (default 600) in memory; the same question at the same time
// is asked once.
import animeSources from "./sources/index.js";
import { buildAnimeEmbeds, embedCheckPage, embedHasEpisode } from "./embeds.mjs";
import { findMovieTitle, movieServers } from "./movie-servers.mjs";

const MAX_PROVIDERS = 3;
const MOVIE_TITLE_SECONDS = 24 * 3600;
const MOVIE_WAIT_MS = 4000;
const message = (error) => (error instanceof Error ? error.message : String(error));
const embedTrace = (count) => ({ provider: "embeds", step: "embed", status: "ok", ms: 0, note: `${count} embed(s)` });
const none = () => ({ start: 0, end: 0 });

// --- Small readers (the shapes of the anime sources) ----------------------------------------------------------------

const asObject = (value) => (value && typeof value === "object" && !Array.isArray(value) ? value : {});
const asList = (value) => (Array.isArray(value) ? value.filter((v) => v && typeof v === "object") : []);
const asText = (value) => (typeof value === "string" ? value : value == null ? "" : String(value));
const sameNumber = (value, n) => Number(value) === n;

function streamKind(url, type, isM3U8) {
  const t = asText(type).toLowerCase();
  if (t === "embed") return "embed";
  if (t === "mp4") return "mp4";
  if (t === "dash" || /\.mpd(\?|$)/i.test(url)) return null; // not playable here
  if (t === "hls" || t === "m3u8" || isM3U8 === true || /\.m3u8(\?|$)/i.test(url)) return "hls";
  if (/\.mp4(\?|$)/i.test(url)) return "mp4";
  return null;
}

function tracks(items) {
  return asList(items)
    .filter((t) => asText(t.kind) !== "thumbnails")
    .map((t) => {
      const language = asText(t.lang || t.srclang || t.language || t.label);
      return { url: asText(t.url || t.file), language, label: asText(t.label || t.lang || language) };
    })
    .filter((t) => t.url);
}

function headersOf(...values) {
  const found = {};
  for (const value of values) {
    for (const [key, item] of Object.entries(asObject(value))) if (typeof item === "string" && item) found[key] = item;
  }
  return found;
}

function skipTimes(value) {
  const s = asObject(value);
  const start = Number(s.start);
  const end = Number(s.end);
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? { start, end } : null;
}

/** The providers of an episodes answer that have the episode in this audio: [{ provider, episode: { id } }]. */
function providerEpisodes(body, audio, n) {
  const wrapped = asObject(body.providers);
  const entries = Object.keys(wrapped).length
    ? Object.entries(wrapped)
    : Object.entries(body).filter(([key]) => !["page", "type", "mappings", "_unknownProviders"].includes(key));
  return entries
    .map(([provider, value]) => ({
      provider,
      episode: asList(asObject(asObject(value).episodes)[audio]).find((e) => sameNumber(e.number, n)),
    }))
    .filter((p) => p.episode && asText(p.episode.id).includes("watch/"));
}

/** "Mkissa · HD-1" (the provider makes the server names of two providers different). */
function serverName(provider, server) {
  const who = provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "";
  return who ? (server ? `${who} · ${server}` : who) : server || "Anime";
}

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
 * engine: the anime sources ({ fetch(request, env) → Response }), sources/index.js by default (a fake in the tests).
 * cacheSeconds: how long a direct answer stays in memory.
 * fetchPage: reads the page of an embed for its check (a fake in the tests).
 * tmdbKey: the TMDB token (TMDB_KEY); without it there are no movie servers. movieTitle: a fake in the tests.
 */
export function createAnimeFinder({
  engine = animeSources, cacheSeconds = 600, log = () => {}, fetchPage = fetch, tmdbKey = "",
  movieTitle = (anilistId) => findMovieTitle(anilistId, { key: tmdbKey }),
} = {}) {
  const cache = new Map();
  const inflight = new Map();

  /** One GET on the in-process anime sources: /episodes/{anilistId} or /watch/… (no network hop, no key). */
  async function ask(path, seconds = 30_000) {
    const response = await engine.fetch(new Request(`http://anime.local${path}`, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(seconds),
    }), {});
    if (!response.ok) throw new Error(`${response.status} ${path.split("?")[0]}`);
    return response.json();
  }

  async function remembered(cacheKey, work, seconds = cacheSeconds) {
    const saved = cache.get(cacheKey);
    if (saved && saved.until > Date.now()) return saved.answer;
    if (inflight.has(cacheKey)) return inflight.get(cacheKey);
    const run = (async () => {
      const answer = await work();
      if (cache.size > 500) cache.clear();
      cache.set(cacheKey, { until: Date.now() + seconds * 1000, answer });
      return answer;
    })().finally(() => inflight.delete(cacheKey));
    inflight.set(cacheKey, run);
    return run;
  }

  /** One episode from the anime sources: the episode list → the first providers that answer (3 at the same time).
   *  Returns { streams, embeds, intro, outro, trace } with streams normalized to the provider stream shape. */
  async function watch({ anilistId, episode, audio = "sub" }) {
    const trace = [];
    const episodesBody = asObject(await ask(`/episodes/${anilistId}`));
    const all = providerEpisodes(episodesBody, audio, episode);
    const streams = [];
    const embeds = [];
    const seenStreams = new Set();
    const seenEmbeds = new Set();
    let intro = null;
    let outro = null;
    for (let i = 0; i < all.length && streams.length === 0; i += MAX_PROVIDERS) {
      const batch = all.slice(i, i + MAX_PROVIDERS);
      const answers = await Promise.all(batch.map(async ({ provider, episode: chosen }) => {
        const start = Date.now();
        const path = `/${asText(chosen.id).replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}`;
        try {
          const body = asObject(await ask(path));
          return { provider, body, ms: Date.now() - start };
        } catch (error) {
          trace.push({ provider, step: "anime", status: "error", ms: Date.now() - start, note: message(error) });
          return null;
        }
      }));
      for (const found of answers) {
        if (!found) continue;
        const { provider, body, ms } = found;
        const topStreams = asList(body.streams);
        if (!intro) intro = skipTimes(body.intro) || skipTimes(topStreams[0]?.intro);
        if (!outro) outro = skipTimes(body.outro) || skipTimes(topStreams[0]?.outro);
        const baseHeaders = headersOf(body.headers);
        const topTracks = tracks(body.subtitles);
        let count = 0;
        for (const item of topStreams) {
          if (item.isActive === false) continue;
          const target = asText(item.url);
          const type = streamKind(target, item.type, item.isM3U8);
          if (!target || !type) continue;
          const server = serverName(provider, asText(item.server));
          const language = asText(item.language) || audio;
          if (type === "embed") {
            if (!/^https:\/\//i.test(target) || seenEmbeds.has(target)) continue;
            seenEmbeds.add(target);
            embeds.push({ url: target, server, language, country: "" });
            continue;
          }
          if (!/^https:\/\//i.test(target) || seenStreams.has(target)) continue;
          seenStreams.add(target);
          const merged = { ...baseHeaders, ...headersOf(item.headers) };
          const referer = asText(item.referer) || merged.Referer || merged.referer || "";
          delete merged.Referer;
          delete merged.referer;
          if (referer) merged.Referer = referer;
          const subtitles = [];
          for (const track of [...tracks(item.subtitles), ...topTracks]) {
            if (/^https:\/\//i.test(track.url) && !subtitles.some((t) => t.url === track.url)) subtitles.push(track);
          }
          const stream = {
            url: target, type, server, quality: asText(item.quality), language, headers: merged, subtitles, origin: provider,
          };
          const playlistKey = asText(item.playlist_key);
          if (playlistKey) stream.playlist_key = playlistKey;
          streams.push(stream);
          count++;
        }
        trace.push({ provider, step: "anime", status: "ok", ms, note: `${count} stream(s)` });
      }
    }
    const names = new Map();
    for (const stream of streams) {
      const n = (names.get(stream.server) ?? 0) + 1;
      names.set(stream.server, n);
      if (n > 1) stream.server = `${stream.server} ${n}`;
    }
    return { streams, embeds, intro, outro, trace };
  }

  /** The embeds that have the episode. An answer that is not known is not remembered, and its embed stays. */
  async function embedsFor(question) {
    const checked = await Promise.all(buildAnimeEmbeds(question).map(async (embed) => {
      const page = embedCheckPage(embed.url);
      if (!page) return embed;
      const has = await remembered(`embed:${page}`, async () => {
        const known = await embedHasEpisode(page, fetchPage);
        if (known === null) throw new Error("not known");
        return known;
      }).catch(() => true);
      return has ? embed : null;
    }));
    return checked.filter(Boolean);
  }

  /** The movie servers of the episode. A slow answer is ready for the next question; an error is not remembered. */
  async function moviesFor({ anilistId, episode }) {
    if (!tmdbKey) return [];
    let timer;
    const found = await Promise.race([
      remembered(`tmdb:${anilistId}`, () => movieTitle(anilistId), MOVIE_TITLE_SECONDS),
      new Promise((done) => { timer = setTimeout(done, MOVIE_WAIT_MS, null); }),
    ]).catch((error) => { log(`anime_finder tmdb ${anilistId} → error: ${message(error)}`); return null; })
      .finally(() => clearTimeout(timer));
    return movieServers(found, episode);
  }

  /** question: { kind: "anime", anilistId, episode, audio: "sub" | "dub" }. */
  async function answer(question, { direct = false } = {}) {
    const embeds = (await Promise.all([embedsFor(question), moviesFor(question)])).flat();
    const summary = embedTrace(embeds.length);
    const base = { status: "ok", kind: "anime", cmsId: question.anilistId, audio: question.audio };
    if (!direct) {
      return { ...base, embeds, streams: [], intro: none(), outro: none(), trace: [summary] };
    }
    const cacheKey = `anime:${question.anilistId}:${question.episode}:${question.audio}`;
    try {
      const found = await remembered(cacheKey, async () => {
        const result = await watch(question);
        return {
          streams: Array.isArray(result.streams) ? result.streams : [],
          embeds: Array.isArray(result.embeds) ? result.embeds : [],
          intro: result.intro || none(),
          outro: result.outro || none(),
          trace: Array.isArray(result.trace) ? result.trace : [],
        };
      });
      return {
        ...base, embeds: mergeEmbeds(embeds, found.embeds), streams: found.streams,
        intro: found.intro, outro: found.outro, trace: [summary, ...found.trace],
      };
    } catch (error) {
      log(`anime_finder direct ${cacheKey} → error: ${message(error)}`);
      return {
        ...base, embeds, streams: [], intro: none(), outro: none(),
        trace: [summary, { provider: "direct", step: "anime", status: "error", ms: 0, note: message(error) }],
      };
    }
  }

  /** The episode numbers of one title from the anime sources (for a title without a count on AniList).
   *  Returns { status, kind, cmsId, episodes: [1, 2, ...], trace }. An error is not remembered. */
  async function episodes(anilistId) {
    const base = { status: "ok", kind: "anime", cmsId: anilistId };
    const start = Date.now();
    const cacheKey = `episodes:${anilistId}`;
    try {
      return await remembered(cacheKey, async () => {
        const body = asObject(await ask(`/episodes/${anilistId}`));
        const wrapped = asObject(body.providers);
        const trace = [];
        const numbers = new Set();
        for (const [provider, value] of Object.entries(Object.keys(wrapped).length ? wrapped : body)) {
          const lists = asObject(asObject(value).episodes);
          const found = [...asList(lists.sub), ...asList(lists.dub)].map((e) => Number(e.number))
            .filter((n) => Number.isInteger(n) && n > 0 && n <= 2000);
          if (!found.length) continue;
          found.forEach((n) => numbers.add(n));
          trace.push({ provider, step: "episodes", status: "ok", ms: Date.now() - start, note: `${new Set(found).size} episode(s)` });
        }
        return { ...base, episodes: [...numbers].sort((a, b) => a - b), trace };
      });
    } catch (error) {
      return { ...base, episodes: [], trace: [{ provider: "direct", step: "episodes", status: "error", ms: Date.now() - start, note: message(error) }] };
    }
  }

  return { answer, episodes };
}
