// Movies / TV stream providers (prototype): the same idea as kit/replicas.ts for anime, after @movie-web/providers:
//   source (provider): TMDB title → embed URL(s) / direct streams
//   embed extractor:   embed page → playable streams (HLS / MP4 + Referer/Origin headers)
// The question is a TMDB title (movie, or one TV episode) instead of an AniList episode. Streams have the shape the
// video proxy Worker of the CMS expects (CMS/core/proxy_worker.js: sends the Referer/headers, rewrites the .m3u8
// links, signs every link), like the kitsune_replica format of kit/replicas.ts (proxied()).
//
// Adding a provider: a SourceDefinition (embed URLs or direct streams) or an EmbedDefinition (reads one embed host).
// Tests: kit-tests/movie-providers.test.mjs (no network: the pages are fakes).
// Prototype note: embed sites change their pages and domains often; these adapters are the starting point, not a
// promise of uptime. Use them only for sources that allow it (see MOVIES-TV/MOVIE_STREAMS.md).

export type MovieKind = "movie" | "tv";

export type MovieQuestion = {
  kind: MovieKind;
  tmdbId: number;
  /** The IMDb ID when the caller has it (TMDB external_ids): some sources take it better than the TMDB ID. */
  imdbId?: string;
  /** TV only; 1 when missing. */
  season?: number;
  /** TV only; 1 when missing. */
  episode?: number;
  title?: string;
  year?: number;
};

export type MovieHeaders = Record<string, string>;
export type MovieSubtitle = { url: string; language: string; label?: string };

export type MovieTrace = {
  provider: string;
  step: "source" | "embed";
  status?: "ok" | "error";
  ms?: number;
  note?: string;
  url?: string;
};

/** A playable stream: the fields that the video proxy Worker needs (url, Referer/Origin headers, subtitles). */
export type MovieStream = {
  url: string;
  type: "hls" | "mp4";
  server: string; // the provider name shown to the visitor: "VidSrc", "2Embed"
  quality: string; // "auto" when the source does not say
  language: string;
  subtitles: MovieSubtitle[];
  origin: string; // where the stream was found (the provider or the embed host)
  headers: MovieHeaders;
};

export type MovieContext = {
  fetch: typeof fetch;
  trace: MovieTrace[];
  timeoutMs: number;
  /** Extra headers sent to every source (for example an HTTP proxy of your own). */
  headers?: MovieHeaders;
};

/** One embed host: the address of an embed page → the streams (HLS/MP4) it hides. */
export type EmbedDefinition = {
  id: string;
  name: string;
  /** Higher: tried first. */
  rank: number;
  /** Host suffixes it reads; "*" = every host (the last resort). */
  hosts: string[];
  scrape(url: string, ctx: MovieContext, server: string): Promise<MovieStream[]>;
};

export type SourceResult = {
  /** Embed pages to read with the embed extractors (matched by host, or by embed: the extractor id). */
  embeds?: { url: string; embed?: string }[];
  /** Streams the provider gives directly (no embed page). */
  streams?: MovieStream[];
};

/** One provider: the TMDB title → embed pages / streams. */
export type SourceDefinition = {
  id: string;
  name: string;
  /** Higher: asked first. */
  rank: number;
  kinds: MovieKind[];
  enabled?: boolean;
  scrape(question: Readonly<MovieQuestion>, ctx: MovieContext): Promise<SourceResult>;
};

export type MovieAnswer = { streams: MovieStream[]; trace: MovieTrace[] };
export type MovieOptions = {
  sources?: SourceDefinition[];
  embeds?: EmbedDefinition[];
  fetch?: typeof fetch;
  /** Timeout of one HTTP request (default 10 s). */
  timeoutMs?: number;
  /** Timeout of one source, embeds included (default 14 s): a slow source gives nothing, the others answer. */
  providerTimeoutMs?: number;
  headers?: MovieHeaders;
};

export const MOVIE_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";
const DEFAULT_TIMEOUT = 10_000;
const DEFAULT_PROVIDER_TIMEOUT = 14_000;
const VIDSRC_RCP_BASE = "https://vidsrc.stream"; // the host that the streams of VidSrc ask as Referer
const URL_IN_TEXT = /https?:\/\/[^\s"'<>\\]+?\.(?:m3u8|mp4)(?:\?[^\s"'<>\\]*)?/i;
const RELATIVE_IN_TEXT = /(?:file|source|url|src)["']?\s*[:=]\s*["'](\/[^"']+?\.(?:m3u8|mp4)(?:\?[^"']*)?)["']/i;

class ProviderError extends Error {}

const message = (error: unknown) => (error instanceof Error ? error.message : String(error));

function streamType(url: string): "hls" | "mp4" | null {
  const clean = url.split("#")[0];
  if (/\.m3u8(\?|$)/i.test(clean)) return "hls";
  if (/\.mp4(\?|$)/i.test(clean)) return "mp4";
  return null;
}

function decodeBase64Text(value: string): string {
  let clean = value.replace(/[\s\r\n]+/g, "").replace(/-/g, "+").replace(/_/g, "/");
  while (clean.length % 4) clean += "=";
  try {
    return atob(clean);
  } catch {
    return "";
  }
}

/** VidSrc's player: file:"//<base64 with /@#@/...== pieces inside>" — the pattern of @movie-web/providers' embed. */
export function decodeVidSrcFile(raw: string): string {
  let payload = raw.trim();
  if (payload.startsWith("//")) payload = payload.slice(2);
  if (/^https?:\/\//i.test(payload)) return payload;
  payload = payload.replace(/\/@#@\/[^=/]+==/g, "");
  return decodeBase64Text(payload).trim();
}

async function getText(ctx: MovieContext, url: string, headers: MovieHeaders = {}): Promise<string> {
  const response = await ctx.fetch(url, {
    headers: {
      "User-Agent": MOVIE_UA,
      Accept: "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8",
      "Accept-Language": "en-US,en;q=0.9",
      ...ctx.headers,
      ...headers,
    },
    redirect: "follow",
    signal: AbortSignal.timeout(ctx.timeoutMs),
  });
  if (!response.ok) throw new ProviderError(`HTTP ${response.status}`);
  return response.text();
}

async function getJson(ctx: MovieContext, url: string, headers: MovieHeaders = {}): Promise<any> {
  const text = await getText(ctx, url, headers);
  try {
    return JSON.parse(text);
  } catch {
    throw new ProviderError("the answer is not JSON");
  }
}

function fromBase64Url(value: string): Uint8Array {
  let text = value.replace(/-/g, "+").replace(/_/g, "/");
  while (text.length % 4) text += "=";
  const binary = atob(text);
  const out = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) out[i] = binary.charCodeAt(i);
  return out;
}

function hexToBytes(hex: string): Uint8Array {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  return out;
}

/** AES-256-GCM: the first 12 bytes are the IV, the rest is the ciphertext and its 16-byte tag. */
async function decryptAesGcm(value: string, hexKey: string): Promise<string> {
  const data = fromBase64Url(value);
  if (data.length < 28) throw new ProviderError("ciphertext too short");
  const key = await crypto.subtle.importKey("raw", hexToBytes(hexKey) as unknown as BufferSource, "AES-GCM", false, ["decrypt"]);
  const plain = await crypto.subtle.decrypt(
    { name: "AES-GCM", iv: data.subarray(0, 12) as unknown as BufferSource }, key, data.subarray(12) as unknown as BufferSource,
  );
  return new TextDecoder().decode(plain);
}

function originOf(url: string): string {
  try {
    return new URL(url).origin;
  } catch {
    return "";
  }
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase();
  } catch {
    return "";
  }
}

function hostMatches(definition: EmbedDefinition, host: string): boolean {
  return definition.hosts.some((candidate) => candidate === "*" || host === candidate || host.endsWith(`.${candidate}`));
}

// --- Sources (providers) ------------------------------------------------------------------------------------------------

export const VIDSRC_BASE = "https://vidsrc.me";
export const TWOEMBED_BASE = "https://www.2embed.cc";

/** The ID that the embed sites read: the IMDb ID (tt…) when the caller has it, else the TMDB ID. */
const idOf = (question: Readonly<MovieQuestion>) => encodeURIComponent(question.imdbId || String(question.tmdbId));
const seasonOf = (question: Readonly<MovieQuestion>) => question.season ?? 1;
const episodeOf = (question: Readonly<MovieQuestion>) => question.episode ?? 1;

/** VidSrc: /embed/movie/{id} or /embed/tv/{id}/{season}/{episode} (id = IMDb when known). */
export const vidsrcSource: SourceDefinition = {
  id: "vidsrc",
  name: "VidSrc",
  rank: 90,
  kinds: ["movie", "tv"],
  async scrape(question) {
    const url = question.kind === "movie"
      ? `${VIDSRC_BASE}/embed/movie/${idOf(question)}`
      : `${VIDSRC_BASE}/embed/tv/${idOf(question)}/${seasonOf(question)}/${episodeOf(question)}`;
    return { embeds: [{ url, embed: "vidsrc" }] };
  },
};

/** 2Embed: /embed/{tmdbId} or /embedtv/{tmdbId}&s={season}&e={episode}; its pages give the HLS address. */
export const twoEmbedSource: SourceDefinition = {
  id: "2embed",
  name: "2Embed",
  rank: 60,
  kinds: ["movie", "tv"],
  async scrape(question) {
    const url = question.kind === "movie"
      ? `${TWOEMBED_BASE}/embed/${question.tmdbId}`
      : `${TWOEMBED_BASE}/embedtv/${question.tmdbId}&s=${seasonOf(question)}&e=${episodeOf(question)}`;
    return { embeds: [{ url }] };
  },
};

// --- The sources that answer without a browser (the shapes of x8rr/movies; update the hosts and keys when they move) ----

export const VIXSRC_BASE = "https://vixsrc.to";
export const VIDROCK_BASE = "https://vidrock.net";
export const VIDPRIME_BASE = "https://vidprime.top";
/** From the VidRock player bundle (64 hex): change it there if the streams stay empty. */
export const VIDROCK_KEY = "7f3e9c2a8b5d1f4e6a9c3b7d2e5f8a1c4b6d9e2f5a8c1b4d7e9f2a5c8b1d4e7f";
/** The x-player-key of VidPrime (the same header as VidSpark). */
export const VIDPRIME_KEY = "f3b72e73c80c9a996574379798703796a1936efa3516a7105cb0e43048b46b5a";
const VIDPRIME_SERVERS: [string, string][] = [["x9pv", "Helix"], ["w7dn", "Orion"], ["vjej", "Zenith"]];

/** VixSrc: /api/movie/{tmdb} → { src } → the embed page gives token, expires and the masterPlaylist url. */
export const vixsrcSource: SourceDefinition = {
  id: "vixsrc",
  name: "VixSrc",
  rank: 100,
  kinds: ["movie", "tv"],
  async scrape(question, ctx) {
    const path = question.kind === "tv"
      ? `/tv/${question.tmdbId}/${seasonOf(question)}/${episodeOf(question)}`
      : `/movie/${question.tmdbId}`;
    const headers = { Referer: `${VIXSRC_BASE}${path}` };
    const answer = await getJson(ctx, `${VIXSRC_BASE}/api${path}`, headers);
    const src = typeof answer?.src === "string" ? answer.src : "";
    if (!src) throw new ProviderError("no src in the API answer");
    const html = await getText(ctx, `${VIXSRC_BASE}${src}`, headers);
    const token = html.match(/['"]token['"]\s*:\s*['"]([^'"]+)['"]/)?.[1];
    const expires = html.match(/['"]expires['"]\s*:\s*['"]([^'"]+)['"]/)?.[1];
    const raw = html.match(/masterPlaylist[\s\S]*?url\s*:\s*['"]([^'"]+)['"]/)?.[1];
    if (!token || !expires || !raw) throw new ProviderError("playlist parameters not found in the embed page");
    const playlist = new URL(raw.replace(/\\\//g, "/"), VIXSRC_BASE);
    playlist.searchParams.set("token", token);
    playlist.searchParams.set("expires", expires);
    const fhd = /window\.canPlayFHD\s*=\s*true/.test(html);
    if (fhd) playlist.searchParams.set("h", "1");
    playlist.searchParams.set("lang", "en");
    return {
      streams: [{
        url: playlist.toString(), type: "hls", server: "VixSrc", quality: fhd ? "1080p" : "auto", language: "",
        subtitles: [], origin: "vixsrc.to", headers: { Referer: `${VIXSRC_BASE}/`, Origin: VIXSRC_BASE },
      }],
    };
  },
};

/** VidRock: /api/movie/{tmdb} or /api/tv/{tmdb}/{s}/{e} → { name: { url (AES-256-GCM, base64url), language, type } }. */
export const vidrockSource: SourceDefinition = {
  id: "vidrock",
  name: "VidRock",
  rank: 90,
  kinds: ["movie", "tv"],
  async scrape(question, ctx) {
    const path = question.kind === "tv"
      ? `tv/${question.tmdbId}/${seasonOf(question)}/${episodeOf(question)}`
      : `movie/${question.tmdbId}`;
    const headers = { Referer: `${VIDROCK_BASE}/${path}`, Origin: VIDROCK_BASE };
    const answer = await getJson(ctx, `${VIDROCK_BASE}/api/${path}`, headers);
    const streams: MovieStream[] = [];
    for (const [name, item] of Object.entries<any>(answer || {})) {
      if (!item || typeof item.url !== "string") continue;
      let url: string;
      try {
        url = await decryptAesGcm(item.url, VIDROCK_KEY);
      } catch {
        continue; // another key or another kind of entry: the other servers still count
      }
      if (!/^https?:\/\//i.test(url)) continue;
      const label = item.language && item.language !== "English" ? `${name} (${item.language})` : name;
      const origin = { Referer: `${VIDROCK_BASE}/`, Origin: VIDROCK_BASE };
      if (!/\.(mp4|mkv|m3u8)(\?|$)/i.test(url)) {
        // some servers give a JSON list of qualities: [{ resolution, url }]
        const list = await getJson(ctx, url, headers).catch(() => null);
        if (Array.isArray(list) && list.length && typeof list[0]?.url === "string" && list[0]?.resolution != null) {
          for (const quality of list) {
            const qualityUrl = String(quality.url);
            streams.push({
              url: qualityUrl, type: /\.m3u8(\?|$)/i.test(qualityUrl) ? "hls" : "mp4", server: `VidRock ${label}`,
              quality: `${quality.resolution}p`, language: item.language || "", subtitles: [], origin: "vidrock.net", headers: origin,
            });
          }
          continue;
        }
      }
      const type = item.type === "mp4" || (/\.(mp4|mkv)(\?|$)/i.test(url) && !/\.m3u8(\?|$)/i.test(url)) ? "mp4" : "hls";
      streams.push({
        url, type, server: `VidRock ${label}`, quality: "auto", language: item.language || "", subtitles: [],
        origin: "vidrock.net", headers: origin,
      });
    }
    if (!streams.length) throw new ProviderError("no stream in the answer");
    return { streams };
  },
};

/** VidPrime: /api/vidora/v1/movie/{tmdb}?source={server} (or /v1/tv/{tmdb}/{s}/{e}) with the x-player-key header. */
export const vidprimeSource: SourceDefinition = {
  id: "vidprime",
  name: "VidPrime",
  rank: 80,
  kinds: ["movie", "tv"],
  async scrape(question, ctx) {
    const isTV = question.kind === "tv";
    const tvPath = `/tv/${question.tmdbId}/${seasonOf(question)}/${episodeOf(question)}`;
    const apiPath = isTV ? `/v1${tvPath}` : `/v1/movie/${question.tmdbId}`;
    const page = `${VIDPRIME_BASE}${isTV ? tvPath : `/movie/${question.tmdbId}`}`;
    const found = await Promise.all(VIDPRIME_SERVERS.map(async ([source, label]): Promise<MovieStream | null> => {
      try {
        const answer = await getJson(ctx, `${VIDPRIME_BASE}/api/vidora${apiPath}?source=${source}`, {
          Referer: page, "x-player-key": VIDPRIME_KEY,
        });
        const url = answer?.result && answer.sources?.[0]?.url;
        if (typeof url !== "string" || /dash-mpd|\.mpd(\?|$)/.test(url)) return null;
        return {
          url, type: /\.mp4(\?|$)/.test(url) ? "mp4" : "hls", server: `VidPrime ${label}`, quality: "auto", language: "",
          subtitles: [], origin: "vidprime.top", headers: { Referer: `${VIDPRIME_BASE}/`, Origin: VIDPRIME_BASE },
        };
      } catch {
        return null;
      }
    }));
    const streams = found.filter((stream): stream is MovieStream => stream !== null);
    if (!streams.length) throw new ProviderError("no server answered");
    return { streams };
  },
};

/** The defaults: the three sources that answer without a browser. */
export const MOVIE_SOURCES: SourceDefinition[] = [vixsrcSource, vidrockSource, vidprimeSource];
/** Kept for reference: their embed pages changed (see MOVIES-TV/MOVIE_STREAMS.md). Give them to movieStreams yourself. */
export const LEGACY_SOURCES: SourceDefinition[] = [vidsrcSource, twoEmbedSource];

// --- Embed extractors ---------------------------------------------------------------------------------------------------

/** VidSrc's page: file:"//<base64>" (or a plain URL) → one HLS/MP4 stream; VidSrc's CDN wants its own Referer. */
export const vidsrcEmbed: EmbedDefinition = {
  id: "vidsrc",
  name: "VidSrc",
  rank: 90,
  hosts: ["vidsrc.stream", "vsrc.su", "vidsrc.me", "vidsrc.xyz", "vidsrc.to", "vidsrc.cc", "vidsrc.net", "cloudnestra.com"],
  async scrape(url, ctx, server) {
    const html = await getText(ctx, url, { Referer: url });
    const raw = html.match(/file:"(.*?)"/)?.[1];
    if (!raw) throw new ProviderError("no file:… in the embed page");
    const decoded = decodeVidSrcFile(raw);
    const type = streamType(decoded);
    if (!type) throw new ProviderError("the embed page gave no HLS/MP4 address");
    const domain = new URL(url).hostname;
    return [{
      url: decoded, type, server, quality: "auto", language: "", subtitles: [],
      origin: domain, headers: { Referer: `${VIDSRC_RCP_BASE}/`, Origin: VIDSRC_RCP_BASE },
    }];
  },
};

/** Every other embed page: the first HLS/MP4 URL in the HTML or its JSON (escaped \/ accepted). */
export const genericEmbed: EmbedDefinition = {
  id: "generic",
  name: "Embed",
  rank: 10,
  hosts: ["*"],
  async scrape(url, ctx, server) {
    const html = (await getText(ctx, url, { Referer: url })).replace(/\\\//g, "/");
    const absolute = html.match(URL_IN_TEXT)?.[0];
    const relative = absolute ? undefined : html.match(RELATIVE_IN_TEXT)?.[1];
    const found = absolute ?? relative ?? "";
    if (!found) throw new ProviderError("no HLS/MP4 address in the embed page");
    const full = found.startsWith("//") ? `https:${found}` : found.startsWith("http") ? found : new URL(found, url).toString();
    const type = streamType(full);
    if (!type) throw new ProviderError("not an HLS/MP4 address");
    const origin = originOf(url);
    return [{ url: full, type, server, quality: "auto", language: "", subtitles: [], origin, headers: { Referer: `${origin}/`, Origin: origin } }];
  },
};

export const MOVIE_EMBEDS: EmbedDefinition[] = [vidsrcEmbed, genericEmbed];

// --- Asking every source -------------------------------------------------------------------------------------------------

function checkQuestion(question: Readonly<MovieQuestion>): void {
  if (!Number.isInteger(question.tmdbId) || question.tmdbId < 1) throw new Error("tmdbId must be a positive integer");
  if (question.kind !== "movie" && question.kind !== "tv") throw new Error("kind must be movie or tv");
  if (question.kind === "tv") {
    if (!Number.isInteger(seasonOf(question)) || seasonOf(question) < 1) throw new Error("season must be a positive integer");
    if (!Number.isInteger(episodeOf(question)) || episodeOf(question) < 1) throw new Error("episode must be a positive integer");
  }
}

type SourceOutcome = { streams: MovieStream[]; traces: MovieTrace[] };

async function collectSource(source: SourceDefinition, question: Readonly<MovieQuestion>, ctx: MovieContext, embeds: EmbedDefinition[]): Promise<SourceOutcome> {
  const traces: MovieTrace[] = [];
  const streams: MovieStream[] = [];
  const started = Date.now();
  let result: SourceResult;
  try {
    result = await source.scrape(question, ctx);
  } catch (error) {
    traces.push({ provider: source.id, step: "source", status: "error", ms: Date.now() - started, note: message(error) });
    return { streams, traces };
  }
  const direct = result.streams ?? [];
  for (const stream of direct) streams.push({ ...stream, server: stream.server || source.name });
  traces.push({
    provider: source.id, step: "source", status: "ok", ms: Date.now() - started,
    note: `${direct.length} stream(s), ${result.embeds?.length ?? 0} embed(s)`,
  });
  for (const item of result.embeds ?? []) {
    const embedStarted = Date.now();
    const host = hostOf(item.url);
    const definition = (item.embed ? embeds.find((embed) => embed.id === item.embed) : undefined)
      ?? embeds.find((embed) => hostMatches(embed, host));
    if (!definition) {
      traces.push({ provider: source.id, step: "embed", status: "error", note: `no extractor for ${host || item.url}`, url: item.url });
      continue;
    }
    try {
      const found = await definition.scrape(item.url, ctx, source.name);
      for (const stream of found) streams.push({ ...stream, server: stream.server || source.name, origin: stream.origin || source.name });
      traces.push({
        provider: source.id, step: "embed", status: "ok", ms: Date.now() - embedStarted,
        note: `${definition.id}: ${found.length} stream(s)`, url: item.url,
      });
    } catch (error) {
      traces.push({
        provider: source.id, step: "embed", status: "error", ms: Date.now() - embedStarted,
        note: `${definition.id}: ${message(error)}`, url: item.url,
      });
    }
  }
  return { streams, traces };
}

/** The sources run at the same time; one that is too slow gives nothing (the others still answer). */
function withTimeout<T>(work: Promise<T>, ms: number, fallback: T): Promise<T> {
  return new Promise<T>((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    work.then((value) => {
      clearTimeout(timer);
      resolve(value);
    }, () => {
      clearTimeout(timer);
      resolve(fallback);
    });
  });
}

/** One title (or one TV episode) from every source (all at the same time). A source that fails or is too slow gives
 *  nothing; the others answer. Streams come in the order of the sources' rank. Not cleaned yet: see cleanMovieStreams. */
export async function movieStreams(question: Readonly<MovieQuestion>, options: MovieOptions = {}): Promise<MovieAnswer> {
  checkQuestion(question);
  const trace: MovieTrace[] = [];
  const ctx: MovieContext = {
    fetch: options.fetch ?? ((input, init) => fetch(input, init)),
    trace,
    timeoutMs: options.timeoutMs ?? DEFAULT_TIMEOUT,
    headers: options.headers,
  };
  const sources = (options.sources ?? MOVIE_SOURCES)
    .filter((source) => source.enabled !== false && source.kinds.includes(question.kind))
    .sort((a, b) => b.rank - a.rank);
  const embeds = [...(options.embeds ?? MOVIE_EMBEDS)].sort((a, b) => b.rank - a.rank);
  const providerTimeoutMs = options.providerTimeoutMs ?? DEFAULT_PROVIDER_TIMEOUT;
  const outcomes = await Promise.all(sources.map((source) => withTimeout(
    collectSource(source, question, ctx, embeds),
    providerTimeoutMs,
    {
      streams: [],
      traces: [{ provider: source.id, step: "source" as const, status: "error" as const, ms: providerTimeoutMs, note: "timeout" }],
    },
  )));
  const streams: MovieStream[] = [];
  for (const outcome of outcomes) {
    streams.push(...outcome.streams);
    trace.push(...outcome.traces);
  }
  return { streams: cleanMovieStreams(streams), trace };
}

/** HTTPS streams only, one entry for each address (merged subtitles), two servers of the same name numbered. */
export function cleanMovieStreams(items: (MovieStream | null | undefined)[]): MovieStream[] {
  const byUrl = new Map<string, MovieStream>();
  for (const item of items) {
    if (!item || !/^https:\/\//i.test(item.url)) continue;
    const key = item.url.trim();
    const old = byUrl.get(key);
    if (!old) {
      byUrl.set(key, { ...item, subtitles: [...(item.subtitles ?? [])] });
      continue;
    }
    for (const subtitle of item.subtitles ?? []) {
      if (!old.subtitles.some((existing) => existing.url === subtitle.url)) old.subtitles.push(subtitle);
    }
  }
  const names = new Map<string, number>();
  return [...byUrl.values()].map((stream) => {
    const count = (names.get(stream.server) ?? 0) + 1;
    names.set(stream.server, count);
    return { ...stream, server: count > 1 ? `${stream.server} ${count}` : stream.server };
  });
}

// --- The video proxy Worker (CMS/core/proxy_worker.js) -------------------------------------------------------------------

/** The query of the Worker's /proxy route: url, referer, headers (without Referer), playlist_key, exp. */
export function proxyQuery(stream: MovieStream, expiresAt: number, playlistKey = ""): URLSearchParams {
  const headers = { ...stream.headers };
  const referer = headers.Referer ?? headers.referer ?? stream.origin ?? "";
  delete headers.Referer;
  delete headers.referer;
  const params = new URLSearchParams();
  params.set("url", stream.url);
  if (referer) params.set("referer", referer);
  if (Object.keys(headers).length) params.set("headers", JSON.stringify(headers));
  if (playlistKey) params.set("playlist_key", playlistKey);
  params.set("exp", String(expiresAt));
  return params;
}

/** The streams as signed links of the video proxy Worker: /proxy?…&exp=…&sig=HMAC("/proxy?" + query). The same HMAC
 *  as kit/replicas.ts proxied() (createHmac("sha256", PROXY_KEY).update(signed).digest("base64url")). */
export async function signMovieStreams(
  streams: MovieStream[],
  options: { origin: string; sign: (text: string) => string | Promise<string>; seconds?: number; playlistKey?: string },
): Promise<MovieStream[]> {
  const origin = options.origin.replace(/\/+$/, "");
  const expiresAt = Math.floor(Date.now() / 1000) + (options.seconds ?? 6 * 3600);
  const link = async (url: string, stream: MovieStream, playlistKey = "") => {
    const params = proxyQuery({ ...stream, url }, expiresAt, playlistKey);
    const signed = `/proxy?${params.toString()}`;
    params.set("sig", await options.sign(signed));
    return `${origin}/proxy?${params.toString()}`;
  };
  const signedStreams: MovieStream[] = [];
  for (const stream of streams) {
    const subtitles: MovieSubtitle[] = [];
    for (const subtitle of stream.subtitles) subtitles.push({ ...subtitle, url: await link(subtitle.url, stream) });
    signedStreams.push({ ...stream, url: await link(stream.url, stream, options.playlistKey ?? ""), subtitles });
  }
  return signedStreams;
}
