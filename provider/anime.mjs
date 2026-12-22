// The anime module of the provider: the kitsune_replica upstream (the kitsune container) behind one door.
//
//   upstream (KITSUNE_URL, internal HTTP)              this module
//   GET /api/episodes/{anilistId}   ──────────────►    /api/* (legacy gateway passthrough, Bearer checked by server)
//   GET /api/watch/{provider}/…     ──────────────►    /api/proxy?...&exp=&sig= (signed playlists and pieces)
//   GET /api/episodes/{anilistId} → /api/{episode.id}  watch() → streams + embeds + intro/outro + trace (for /anime)
//
// The signed video links keep the format of CMS/gateway: sig = HMAC-SHA256(PROVIDER_KEY, path and query before &sig=),
// base64url; the lines of a playlist that kitsune_replica rewrites to /api/proxy get the same end and a signature.
import { createHmac, timingSafeEqual } from "node:crypto";
import { Readable } from "node:stream";

export const PROXY_PATH = "/api/proxy";
const CORS = {
  "access-control-allow-origin": "*",
  "access-control-allow-methods": "GET, HEAD, OPTIONS",
  "access-control-allow-headers": "*",
};
// fetch() gives the body decoded: the length and the encoding of kitsune_replica do not fit it any more.
const DROP = new Set(["connection", "keep-alive", "transfer-encoding", "content-length", "content-encoding"]);
const TIMEOUT = 60_000;
const MAX_PROVIDERS = 3;

const message = (error) => (error instanceof Error ? error.message : String(error));

export const sign = (key, path) => createHmac("sha256", key).update(path).digest("base64url");

export function same(a, b) {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && timingSafeEqual(x, y);
}

/** The path for kitsune_replica (without exp and sig) and the end of the link, or null when the link is not ours. */
export function checkSigned(key, rawPath, now = Date.now() / 1000) {
  const at = rawPath.lastIndexOf("&sig=");
  if (!key || at < 0) return null;
  const signed = rawPath.slice(0, at);
  if (!same(rawPath.slice(at + 5), sign(key, signed))) return null;
  const [path, query = ""] = signed.split("?");
  const parts = query.split("&");
  const exp = Number((parts.find((p) => p.startsWith("exp=")) ?? "").slice(4));
  if (!(exp > now)) return null;
  return { exp, upstreamPath: `${path}?${parts.filter((p) => !p.startsWith("exp=")).join("&")}` };
}

/** Each /api/proxy line (and URI="/api/proxy..." attribute) of a playlist gets exp and its signature. */
export function signPlaylist(key, text, exp) {
  const add = (p) => {
    const signed = `${p}&exp=${exp}`;
    return `${signed}&sig=${sign(key, signed)}`;
  };
  return text
    .split("\n")
    .map((line) => {
      const clean = line.replace(/\r$/, "");
      if (clean.startsWith(`${PROXY_PATH}?`)) return add(clean);
      return clean.replace(/URI="(\/api\/proxy\?[^"]*)"/g, (_, p) => `URI="${add(p)}"`);
    })
    .join("\n");
}

// --- Small readers (the same shapes as CMS/core/proxy_worker.js and TEMPLATES/kit/replicas.ts) ---------------------------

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

/** The provider entries of an episodes answer that have the episode in this audio: [{ provider, episode: { id } }]. */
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

/** "Mkissa · HD-1" (the provider makes the server name of two providers different). */
function serverName(provider, server) {
  const who = provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "";
  return who ? (server ? `${who} · ${server}` : who) : server || "Anime";
}

function plain(response, status, text) {
  response.writeHead(status, { ...CORS, "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" });
  response.end(text);
}

/** The anime side of the provider. upstream = KITSUNE_URL (for example http://kitsune:3000); key = PROVIDER_KEY. */
export function createAnime({ upstream, key = "", fetchImpl = (input, init) => fetch(input, init), timeoutMs = 30_000, log = () => {} } = {}) {
  const root = String(upstream || "").replace(/\/+$/, "");

  async function ask(path, seconds = timeoutMs) {
    if (!root) throw new Error("kitsune upstream is not configured (KITSUNE_URL)");
    const response = await fetchImpl(`${root}${path}`, {
      headers: { Accept: "application/json", "user-agent": "cms-provider" },
      signal: AbortSignal.timeout(seconds),
    });
    if (!response.ok) throw new Error(`${response.status} ${path.split("?")[0]}`);
    return response.json();
  }

  /** One episode from kitsune_replica: the episode list → the first providers that answer (3 at the same time).
   *  Return { streams, embeds, intro, outro, trace }; the streams are in the shape of kit/movie-providers.ts. */
  async function watch({ anilistId, episode, audio = "sub" }) {
    if (!root) throw new Error("kitsune upstream is not configured (KITSUNE_URL)");
    const trace = [];
    const episodesBody = asObject(await ask(`/api/episodes/${anilistId}`));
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
        const path = `/api/${asText(chosen.id).replace(/^\/+/, "").split("/").map(encodeURIComponent).join("/")}`;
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
            embeds.push({ url: target, server, language });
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

  // --- Legacy kitsune_replica gateway -------------------------------------------------------------------------------------

  async function pass(request, response, upstreamPath, exp = 0) {
    if (!root) return plain(response, 502, "kitsune upstream is not configured (KITSUNE_URL).");
    try {
      const answer = await fetchImpl(`${root}${upstreamPath}`, {
        method: request.method,
        headers: { "user-agent": request.headers["user-agent"] ?? "cms-provider" },
        signal: AbortSignal.timeout(TIMEOUT),
      });
      const headers = {};
      for (const [name, value] of answer.headers) if (!DROP.has(name)) headers[name] = value;
      if (exp && /mpegurl/i.test(answer.headers.get("content-type") ?? "")) {
        const body = signPlaylist(key, await answer.text(), exp);
        response.writeHead(answer.status, { ...headers, ...CORS });
        return response.end(body);
      }
      response.writeHead(answer.status, { ...headers, ...CORS });
      if (!answer.body || request.method === "HEAD") return response.end();
      Readable.fromWeb(answer.body).on("error", () => response.destroy()).pipe(response);
    } catch (error) {
      log(`[anime] ${request.method} ${String(upstreamPath).split("?")[0]}: ${message(error)}`);
      if (!response.headersSent) plain(response, 502, "kitsune upstream does not answer.");
      else response.destroy();
    }
  }

  /** GET /api/proxy?...&exp=&sig= — the browser plays a signed video link (no Bearer; the signature is the key). */
  async function proxy(request, response, rawUrl) {
    if (request.method !== "GET" && request.method !== "HEAD") return plain(response, 405, "Method not allowed");
    const found = checkSigned(key, rawUrl);
    if (!found) return plain(response, 403, "This link is not valid or it ended.");
    return pass(request, response, found.upstreamPath, found.exp);
  }

  /** GET /api/... — the website server asks kitsune_replica (Bearer checked by the provider before this call). */
  async function forward(request, response, rawUrl) {
    if (request.method !== "GET" && request.method !== "HEAD") return plain(response, 405, "Method not allowed");
    return pass(request, response, rawUrl, 0);
  }

  return { watch, proxy, forward };
}
