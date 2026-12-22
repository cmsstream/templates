// The movie finder module of the provider: a TMDB title (movie, or one TV episode) → embeds + direct streams.
//   embeds: embeds.mjs (URL builders of third-party iframe players; no network, instant)
//   direct streams: providers.ts (movieStreams: VixSrc, VidRock, VidPrime), asked only with direct=1
// Answers of the direct sources are kept CACHE_SECONDS (default 600) in memory; the same question at the same time
// is asked once.
import { buildEmbeds } from "./embeds.mjs";

const message = (error) => (error instanceof Error ? error.message : String(error));
const embedTrace = (count) => ({ provider: "embeds", step: "embed", status: "ok", ms: 0, note: `${count} embed(s)` });

/** find(question) → { streams, trace } (movieStreams of providers.ts, or a fake in the tests). */
export function createMovieFinder({ find, cacheSeconds = 600, log = () => {} } = {}) {
  const cache = new Map();
  const inflight = new Map();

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

  /** question: { kind: "movie", tmdbId, imdbId? } | { kind: "tv", tmdbId, season, episode, imdbId? }. */
  async function answer(question, { direct = false } = {}) {
    const embeds = buildEmbeds(question);
    const summary = embedTrace(embeds.length);
    if (!direct) return { status: "ok", kind: question.kind, embeds, streams: [], trace: [summary] };
    const cacheKey = `${question.kind}:${question.tmdbId}${question.kind === "tv" ? `:${question.season}:${question.episode}` : ""}${question.imdbId ? `:${question.imdbId}` : ""}`;
    try {
      const found = await remembered(cacheKey, async () => {
        const result = await find(question);
        return {
          streams: Array.isArray(result?.streams) ? result.streams : [],
          trace: (Array.isArray(result?.trace) ? result.trace : []).map(({ provider, step, status, ms, note }) => ({ provider, step, status, ms, note })),
        };
      });
      return { status: "ok", kind: question.kind, embeds, streams: found.streams, trace: [summary, ...found.trace] };
    } catch (error) {
      log(`movie_finder direct ${cacheKey} → error: ${message(error)}`);
      return {
        status: "ok", kind: question.kind, embeds, streams: [],
        trace: [summary, { provider: "direct", step: "source", status: "error", ms: 0, note: message(error) }],
      };
    }
  }

  return { answer };
}
