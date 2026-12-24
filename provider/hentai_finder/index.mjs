// The adult anime finder module of the provider: one episode of an adult AniList title -> direct streams.
// The catalog (ANIME-ADULT templates) is AniList; this module maps the title (English / romaji / native names) to
// the adult sites that have the episode:
//   hentaiworld  HentaiWorld  HLS master + MP4
//   hentaihaven  HentaiHaven HLS master (JSON-LD)
//   hentaisea    HentaiSea   MP4 (JSON-LD)
//   hentaigasm   Hentaigasm  MP4 (JW Player)
// The sources run at the same time; each has its own time limit. Streams are normalized to the provider stream
// shape (url, type, server, quality, language, headers, subtitles, origin, version) so the video proxy Worker signs
// them like the anime and movie streams. version is "uncensored", "censored" or "" (not stated by the source); the
// server name carries it and uncensored streams come first. Answers are kept CACHE_SECONDS (default 600) in memory;
// the same question at the same time is asked once. Only direct=1 runs the sources; direct=0 gives the servers of
// movie_finder for the same title on TMDB (tmdb.mjs).
import { buildAdultEmbeds } from "./embeds.mjs";
import { createHttp } from "./http.mjs";
import { findOnTmdb } from "./tmdb.mjs";
import { find as findHentaiGasm, listEpisodes as listHentaiGasmEpisodes } from "./sources/hentaigasm.mjs";
import { find as findHentaiHaven, listEpisodes as listHentaiHavenEpisodes } from "./sources/hentaihaven.mjs";
import { find as findHentaiSea, listEpisodes as listHentaiSeaEpisodes } from "./sources/hentaisea.mjs";
import { find as findHentaiWorld, listEpisodes as listHentaiWorldEpisodes } from "./sources/hentaiworld.mjs";

const message = (error) => (error instanceof Error ? error.message : String(error));
const none = () => ({ start: 0, end: 0 });
const embedTrace = (count) => ({ provider: "embeds", step: "embed", status: "ok", ms: 0, note: `${count} embed(s)` });

export const defaultFinders = [
  { name: "hentaiworld", find: findHentaiWorld, episodes: listHentaiWorldEpisodes },
  { name: "hentaihaven", find: findHentaiHaven, episodes: listHentaiHavenEpisodes },
  { name: "hentaisea", find: findHentaiSea, episodes: listHentaiSeaEpisodes },
  { name: "hentaigasm", find: findHentaiGasm, episodes: listHentaiGasmEpisodes },
];

const ANILIST_QUERY =
  "query ($id: Int) { Media(id: $id) { id isAdult episodes format startDate { year } title { romaji english native } synonyms } }";

/** The AniList titles of one adult anime (the search words of the sources). */
export async function lookupAniList(anilistId, http) {
  const answer = await http.get("anilist", "https://graphql.anilist.co", {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({ query: ANILIST_QUERY, variables: { id: anilistId } }),
    timeoutMs: 8000,
  });
  if (answer.status !== 200) throw new Error(`anilist HTTP ${answer.status}`);
  let body;
  try {
    body = JSON.parse(answer.text);
  } catch {
    throw new Error("anilist: not JSON");
  }
  const media = body?.data?.Media;
  if (!media) throw new Error(`anilist: title ${anilistId} not found`);
  const names = [media.title?.english, media.title?.romaji, media.title?.native, ...(Array.isArray(media.synonyms) ? media.synonyms : [])];
  const titles = [...new Set(names.filter((name) => typeof name === "string").map((name) => name.trim()).filter(Boolean))];
  if (!titles.length) throw new Error(`anilist: title ${anilistId} has no name`);
  return {
    titles, episodes: Number(media.episodes) || null, adult: media.isAdult === true,
    names: [...new Set(names.slice(0, 3).filter(Boolean))], year: Number(media.startDate?.year) || null, format: media.format || "",
  };
}

const VERSION_LABEL = { uncensored: "Uncensored", censored: "Censored" };
const versionRank = (version) => (version === "uncensored" ? 0 : version === "censored" ? 2 : 1);

function normalizeStreams(list, fallbackOrigin) {
  const seen = new Set();
  const streams = [];
  for (const item of Array.isArray(list) ? list : []) {
    if (!item || typeof item !== "object") continue;
    const url = typeof item.url === "string" ? item.url.trim() : "";
    const type = item.type === "hls" || item.type === "mp4" ? item.type : "";
    if (!/^https:\/\//i.test(url) || !type || seen.has(url)) continue;
    seen.add(url);
    const headers = {};
    for (const [key, value] of Object.entries(item.headers && typeof item.headers === "object" ? item.headers : {})) {
      if (typeof value === "string" && value) headers[key] = value;
    }
    const subtitles = [];
    for (const track of Array.isArray(item.subtitles) ? item.subtitles : []) {
      if (!track || typeof track.url !== "string" || !/^https:\/\//i.test(track.url)) continue;
      const language = String(track.language || track.lang || track.label || "");
      subtitles.push({ url: track.url, language, label: String(track.label || language) });
    }
    const version = item.version === "uncensored" || item.version === "censored" ? item.version : "";
    const baseServer = typeof item.server === "string" && item.server.trim() ? item.server.trim() : fallbackOrigin;
    streams.push({
      url,
      type,
      server: version ? `${baseServer} (${VERSION_LABEL[version]})` : baseServer,
      quality: typeof item.quality === "string" ? item.quality : "",
      language: typeof item.language === "string" && item.language ? item.language : "en",
      headers,
      subtitles,
      origin: typeof item.origin === "string" && item.origin ? item.origin : fallbackOrigin,
      version,
    });
  }
  return streams;
}

function withTimeout(promise, ms, label) {
  let timer;
  return Promise.race([
    promise,
    new Promise((_, reject) => {
      timer = setTimeout(() => reject(new Error(`${label} timeout ${ms} ms`)), ms);
    }),
  ]).finally(() => clearTimeout(timer));
}

/**
 * lookup: async (anilistId, http) -> { titles, episodes, adult } (lookupAniList by default; a fake in the tests).
 * finders: [{ name, find({ titles, episode, http, deadline }) -> { streams, note },
 *             episodes?({ titles, http, deadline }) -> number[] }] (defaultFinders).
 * tmdbKey: the TMDB token (TMDB_KEY); without it direct=0 gives no servers.
 * http: createHttp() or a fake with get(session, url, options) in the tests.
 */
export function createHentaiFinder({
  lookup = lookupAniList,
  finders = defaultFinders,
  http = createHttp(),
  tmdbKey = "",
  cacheSeconds = 600,
  sourceTimeoutMs = Number(process.env.HENTAI_PROVIDER_TIMEOUT_MS || 14_000),
  log = () => {},
} = {}) {
  const cache = new Map();
  const inflight = new Map();
  const titleCache = new Map();
  const titleSeconds = 600;

  async function remember(cacheKey, work) {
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

  async function titleInfo(anilistId) {
    const saved = titleCache.get(anilistId);
    if (saved && saved.until > Date.now()) return saved.value;
    // The player asks the streams and the servers at the same time: AniList is asked once.
    const asking = `title:${anilistId}`;
    if (inflight.has(asking)) return inflight.get(asking);
    const run = (async () => {
      const value = await lookup(anilistId, http);
      if (!value || !Array.isArray(value.titles) || !value.titles.length) throw new Error("anilist: no title");
      if (titleCache.size > 500) titleCache.clear();
      titleCache.set(anilistId, { value, until: Date.now() + titleSeconds * 1000 });
      return value;
    })().finally(() => inflight.delete(asking));
    inflight.set(asking, run);
    return run;
  }

  async function runSources({ anilistId, episode, titles }) {
    const deadline = Date.now() + sourceTimeoutMs;
    const answers = await Promise.all(finders.map(async (finder) => {
      const start = Date.now();
      try {
        const result = await withTimeout(
          Promise.resolve().then(() => finder.find({ anilistId, episode, titles, http, deadline })),
          sourceTimeoutMs,
          finder.name,
        );
        const streams = normalizeStreams(result?.streams, finder.name);
        const note = [streams.length ? `${streams.length} stream(s)` : "no stream", result?.note].filter(Boolean).join(" - ");
        return {
          streams,
          trace: {
            provider: finder.name, step: "source", status: streams.length ? "ok" : "empty", ms: Date.now() - start, note,
          },
        };
      } catch (error) {
        return {
          streams: [],
          trace: { provider: finder.name, step: "source", status: "error", ms: Date.now() - start, note: message(error) },
        };
      }
    }));
    const streams = [];
    const seen = new Set();
    for (const answer of answers) {
      for (const stream of answer.streams) {
        if (seen.has(stream.url)) continue;
        seen.add(stream.url);
        streams.push(stream);
      }
    }
    // Uncensored first (the default of the player), then unspecified, then censored.
    streams.sort((a, b) => versionRank(a.version) - versionRank(b.version));
    const names = new Map();
    for (const stream of streams) {
      const count = (names.get(stream.server) ?? 0) + 1;
      names.set(stream.server, count);
      if (count > 1) stream.server = `${stream.server} ${count}`;
    }
    return { streams, trace: [embedTrace(0), ...answers.map((answer) => answer.trace)] };
  }

  /** direct=0: the servers of movie_finder for this title (none without a sure TMDB title). */
  async function serversOf(question) {
    const start = Date.now();
    // An error of AniList or TMDB goes to the route (500): the video proxy Worker does not keep it.
    const info = await titleInfo(question.anilistId);
    const found = await remember(`tmdb:${question.anilistId}`, () => findOnTmdb(info, http, tmdbKey));
    return {
      embeds: buildAdultEmbeds(question, found),
      trace: [{
        provider: "tmdb", step: "lookup", status: found ? "ok" : "empty", ms: Date.now() - start,
        note: found ? `${found.kind} ${found.tmdbId}` : "no title with this name and year",
      }],
    };
  }

  /** question: { kind: "anime_adult", anilistId, episode }. */
  async function answer(question, { direct = false, servers = false } = {}) {
    if (servers && !direct) {
      const { embeds, trace } = await serversOf(question);
      return {
        status: "ok", kind: "anime_adult", cmsId: question.anilistId, embeds, streams: [], intro: none(), outro: none(),
        trace: [embedTrace(embeds.length), ...trace],
      };
    }
    const embeds = [];
    const summary = embedTrace(embeds.length);
    const base = { status: "ok", kind: "anime_adult", cmsId: question.anilistId };
    if (!direct) {
      return { ...base, embeds, streams: [], intro: none(), outro: none(), trace: [summary] };
    }
    const cacheKey = `hentai:${question.anilistId}:${question.episode}`;
    let info;
    try {
      const start = Date.now();
      info = await titleInfo(question.anilistId);
      log(`hentai_finder anilist ${question.anilistId}: ${info.titles[0]} (${Date.now() - start} ms)`);
    } catch (error) {
      log(`hentai_finder lookup ${question.anilistId} -> error: ${message(error)}`);
      return {
        ...base, embeds, streams: [], intro: none(), outro: none(),
        trace: [summary, { provider: "anilist", step: "lookup", status: "error", ms: 0, note: message(error) }],
      };
    }
    try {
      const found = await remember(cacheKey, () => runSources({ anilistId: question.anilistId, episode: question.episode, titles: info.titles }));
      return {
        ...base, embeds, streams: found.streams, intro: none(), outro: none(), trace: [summary, ...found.trace.slice(1)],
      };
    } catch (error) {
      log(`hentai_finder direct ${cacheKey} -> error: ${message(error)}`);
      return {
        ...base, embeds, streams: [], intro: none(), outro: none(),
        trace: [summary, { provider: "direct", step: "source", status: "error", ms: 0, note: message(error) }],
      };
    }
  }

  /** The episode numbers of one title from the sources (for a title whose AniList entry has episodes: null).
   *  Returns { status, kind, cmsId, episodes: [1, 2, ...], trace }. Kept CACHE_SECONDS in memory. */
  async function episodes(anilistId) {
    const cacheKey = `episodes:${anilistId}`;
    const saved = cache.get(cacheKey);
    if (saved && saved.until > Date.now()) return saved.answer;
    if (inflight.has(cacheKey)) return inflight.get(cacheKey);
    const run = (async () => {
      let info;
      try {
        info = await titleInfo(anilistId);
      } catch (error) {
        return {
          status: "ok", kind: "anime_adult", cmsId: anilistId, episodes: [],
          trace: [{ provider: "anilist", step: "lookup", status: "error", ms: 0, note: message(error) }],
        };
      }
      const deadline = Date.now() + sourceTimeoutMs;
      const trace = [];
      const lists = await Promise.all(finders.map(async (finder) => {
        if (typeof finder.episodes !== "function") return [];
        const start = Date.now();
        try {
          const result = await withTimeout(
            Promise.resolve().then(() => finder.episodes({ anilistId, titles: info.titles, http, deadline })),
            sourceTimeoutMs,
            finder.name,
          );
          const raw = Array.isArray(result) ? result : Array.isArray(result?.episodes) ? result.episodes : [];
          const numbers = [...new Set(raw.map(Number).filter((n) => Number.isInteger(n) && n > 0 && n <= 2000))].sort((a, b) => a - b);
          trace.push({
            provider: finder.name, step: "episodes", status: numbers.length ? "ok" : "empty", ms: Date.now() - start,
            note: numbers.length ? `${numbers.length} episode(s)` : "no episode list",
          });
          return numbers;
        } catch (error) {
          trace.push({ provider: finder.name, step: "episodes", status: "error", ms: Date.now() - start, note: message(error) });
          return [];
        }
      }));
      const numbers = [...new Set(lists.flat())].sort((a, b) => a - b);
      const answer = { status: "ok", kind: "anime_adult", cmsId: anilistId, episodes: numbers, trace };
      if (cache.size > 500) cache.clear();
      cache.set(cacheKey, { until: Date.now() + cacheSeconds * 1000, answer });
      return answer;
    })().finally(() => inflight.delete(cacheKey));
    inflight.set(cacheKey, run);
    return run;
  }

  return { answer, episodes };
}
