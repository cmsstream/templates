// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// Template adapter: the replicas (our servers) of this website → one clean list of video options.
//   1. The CMS writes the API links of this website in CMS_REPLICAS (name, format, url). template.json "replicas"
//      lists the formats that this template can read.
//   2. replicaEpisode() asks each replica like the real client of its format: first the episode list, to find the
//      real provider and episode ID, then the sources of that episode (CMS/docs/research/AGGREGATOR_CONTRACTS.md).
//   3. cleanStreams() keeps https videos only, removes duplicate addresses, merges subtitles, names each server once.
// Server code only: the browser never sees the addresses of our servers, except the /proxy of a kitsune_replica replica
// (the video hosts ask for their Referer, so the browser plays HLS and subtitles through it).
// Logs: each call goes to the server log (Railway → Logs) with its full address, status and time, and into
// EpisodeAnswer.trace without the address (the page can show it in the browser console). REPLICA_LOG=off stops
// the server log.

import { createHmac } from "node:crypto";

export type Audio = "sub" | "dub";
export type CleanTrack = { url: string; language: string; label: string };
export type CleanStream = {
  url: string; type: "hls" | "mp4" | "embed"; quality: string; server: string; language: string; audio: Audio;
  subtitles: CleanTrack[]; origin: string; headers: Record<string, string>;
};
export type Skip = { start: number; end: number };
/** key: a protected server (CMS → API links → Secret key). The calls send it, the proxy links are signed with it. */
export type Replica = { name: string; format: string; url: string; key?: string };
export type EpisodeQuestion = {
  anilistId: number;
  episode: number;
  audio?: Audio;
  /** The names of the title. Only the formats with their own IDs (aniwatch) need them. */
  titles?: () => Promise<string[]>;
};
/** One step of the calls: a request (path, status, ms) or a note (why a step found nothing, or the result). */
export type TraceEntry = { replica: string; format: string; path?: string; status?: number | "error" | "memory"; ms?: number; note?: string };
export type EpisodeAnswer = { streams: (CleanStream | null)[]; intro: Skip | null; outro: Skip | null; trace?: TraceEntry[] };

type Raw = Record<string, unknown>;
type Proxy = { base: string; key: string };
type Ask = ((path: string, seconds?: number) => Promise<unknown>) & { note: (text: string) => void; root: string; key: string };
type Format = (ask: Ask, q: Required<Omit<EpisodeQuestion, "titles">> & Pick<EpisodeQuestion, "titles">, origin: string) => Promise<EpisodeAnswer>;

const TIMEOUT = 30_000; // each call to a replica: after 30 seconds the template stops waiting
const MAX_PROVIDERS = 3; // for each replica: the first providers that have the episode
const LIST_SECONDS = 600; // episode lists and ID mappings stay 10 minutes in memory
const EMPTY: EpisodeAnswer = { streams: [], intro: null, outro: null };

export function replicasFromEnv(): Replica[] {
  try {
    const list = JSON.parse(process.env.CMS_REPLICAS || "[]");
    return Array.isArray(list) ? list.filter((r) => r && typeof r.url === "string" && typeof r.format === "string") : [];
  } catch {
    return [];
  }
}

/** Cloudflare proxy Workers of this website (CMS_PROXY_WORKERS: [{url, key}]). Empty: the kitsune_replica /proxy. */
function proxyWorkers(): Proxy[] {
  try {
    const list = JSON.parse(process.env.CMS_PROXY_WORKERS || "[]");
    return Array.isArray(list)
      ? list.filter((w) => w && typeof w.url === "string" && typeof w.key === "string")
          .map((w) => ({ base: `${w.url.replace(/\/+$/, "")}/proxy`, key: w.key }))
      : [];
  } catch {
    return [];
  }
}

let proxyTurn = 0;

/** The next proxy of the list (round-robin: each playlist, piece or subtitle goes to the next Worker). */
function nextProxy(proxies: Proxy[]): Proxy {
  return proxies[proxyTurn++ % proxies.length];
}

/** The proxy Workers of this website, or the /proxy of the kitsune_replica itself when no Worker is selected. */
function proxyList(ask: Ask): Proxy[] {
  const workers = proxyWorkers();
  return workers.length ? workers : [{ base: `${ask.root}/proxy`, key: ask.key }];
}

// --- Small readers -------------------------------------------------------------------------------------------------

const text = (value: unknown) => (typeof value === "string" ? value : value == null ? "" : String(value));
const list = (value: unknown): Raw[] => (Array.isArray(value) ? value.filter((v) => v && typeof v === "object") : []);
const object = (value: unknown): Raw => (value && typeof value === "object" && !Array.isArray(value) ? (value as Raw) : {});
const sameNumber = (value: unknown, n: number) => Number(value) === n;

function kind(url: string, type?: unknown, isM3U8?: unknown): CleanStream["type"] | null {
  const t = text(type).toLowerCase();
  if (t === "embed") return "embed";
  if (t === "mp4") return "mp4";
  if (t === "dash" || /\.mpd(\?|$)/i.test(url)) return null; // not playable here
  if (t === "hls" || t === "m3u8" || isM3U8 === true || /\.m3u8(\?|$)/i.test(url)) return "hls";
  if (/\.mp4(\?|$)/i.test(url)) return "mp4";
  return null;
}

function tracks(items: unknown): CleanTrack[] {
  return list(items)
    .filter((t) => text(t.kind) !== "thumbnails")
    .map((t) => {
      const language = text(t.lang || t.srclang || t.language || t.label);
      return { url: text(t.url || t.file), language, label: text(t.label || t.lang || language) };
    })
    .filter((t) => t.url);
}

function headersOf(...values: unknown[]): Record<string, string> {
  const found: Record<string, string> = {};
  for (const value of values) {
    for (const [key, item] of Object.entries(object(value))) if (typeof item === "string" && item) found[key] = item;
  }
  return found;
}

function skip(value: unknown): Skip | null {
  const s = object(value);
  const start = Number(s.start), end = Number(s.end);
  return Number.isFinite(start) && Number.isFinite(end) && end > start ? { start, end } : null;
}

function stream(origin: string, audio: Audio, url: unknown, type: CleanStream["type"] | null, extra: Raw,
                subtitles: CleanTrack[], headers: Record<string, string>): CleanStream | null {
  const address = text(url);
  if (!address || !type || extra.isActive === false) return null;
  const referer = text(extra.referer);
  return {
    url: address, type, quality: text(extra.quality), server: text(extra.server) || origin,
    language: text(extra.language), audio, subtitles, origin,
    headers: { ...headers, ...headersOf(extra.headers), ...(referer ? { Referer: referer } : {}) },
  };
}

// --- The formats ---------------------------------------------------------------------------------------------------

/** Anify: /episodes/{id} → [{providerId, episodes[{id, number}]}] → /sources with the real providerId and watchId. */
const anify: Format = async (ask, q, origin) => {
  const providers = list(await ask(`/episodes/${q.anilistId}`, LIST_SECONDS))
    .map((p) => ({ provider: text(p.providerId), episode: list(p.episodes).find((e) => sameNumber(e.number, q.episode)) }))
    .filter((p) => p.provider && p.episode && text(p.episode.id))
    .slice(0, MAX_PROVIDERS);
  ask.note(providers.length ? `providers with episode ${q.episode}: ${providers.map((p) => p.provider).join(", ")}`
    : `no provider has episode ${q.episode} in /episodes/${q.anilistId}`);
  const answers = await Promise.allSettled(providers.map(async ({ provider, episode }) => {
    const query = new URLSearchParams({
      id: String(q.anilistId), episodeNumber: String(q.episode), providerId: provider,
      watchId: text(episode!.id), subType: q.audio,
    });
    const body = object(await ask(`/sources?${query}`));
    const headers = headersOf(body.headers);
    // Anify gives no type: an address without .mp4 is HLS.
    const streams = list(body.sources).map((s) =>
      stream(`${origin} ${provider}`, q.audio, s.url, kind(text(s.url)) ?? "hls", s, tracks(body.subtitles), headers));
    return { streams, intro: skip(body.intro), outro: skip(body.outro) };
  }));
  return merge(answers);
};

/** Consumet /meta/anilist: /episodes/{id} → [{id, number}] → /watch/{episodeId}. */
const consumet: Format = async (ask, q, origin) => {
  const dub = q.audio === "dub" ? "?dub=true" : "";
  const episode = list(await ask(`/meta/anilist/episodes/${q.anilistId}${dub}`, LIST_SECONDS))
    .find((e) => sameNumber(e.number, q.episode));
  if (!episode || !text(episode.id)) {
    ask.note(`episode ${q.episode} is not in the ${q.audio} episode list`);
    return EMPTY;
  }
  const body = object(await ask(`/meta/anilist/watch/${encodeURIComponent(text(episode.id))}`));
  const headers = headersOf(body.headers);
  return {
    streams: [
      ...list(body.sources).map((s) =>
        stream(origin, q.audio, s.url, kind(text(s.url), undefined, s.isM3U8), s, tracks(body.subtitles), headers)),
      body.embedURL ? stream(origin, q.audio, body.embedURL, "embed", {}, [], {}) : null,
    ],
    intro: skip(body.intro),
    outro: skip(body.outro),
  };
};

/** aniwatch-api v2 (HiAnime): its own anime IDs. Search the title, confirm the AniList ID, then
 * /anime/{id}/episodes → /episode/servers → /episode/sources for each server of the audio. */
const aniwatch: Format = async (ask, q, origin) => {
  const animeId = await aniwatchId(ask, q.anilistId, q.titles);
  if (!animeId) {
    ask.note(`no search result has anilistId ${q.anilistId}`);
    return EMPTY;
  }
  ask.note(`anime ID: ${animeId}`);
  const data = object(object(await ask(`/api/v2/hianime/anime/${encodeURIComponent(animeId)}/episodes`, LIST_SECONDS)).data);
  const episode = list(data.episodes).find((e) => sameNumber(e.number, q.episode));
  const episodeId = text(episode?.episodeId);
  if (!episodeId) {
    ask.note(`episode ${q.episode} is not in /anime/${animeId}/episodes`);
    return EMPTY;
  }
  const id = encodeURIComponent(episodeId); // "{animeId}?ep={n}": the "?" is part of the value
  const servers = list(object(object(await ask(`/api/v2/hianime/episode/servers?animeEpisodeId=${id}`)).data)[q.audio])
    .map((s) => text(s.serverName))
    .filter(Boolean)
    .slice(0, MAX_PROVIDERS);
  ask.note(servers.length ? `${q.audio} servers: ${servers.join(", ")}` : `no ${q.audio} server for ${episodeId}`);
  const answers = await Promise.allSettled(servers.map(async (server) => {
    const body = object(object(await ask(
      `/api/v2/hianime/episode/sources?animeEpisodeId=${id}&server=${encodeURIComponent(server)}&category=${q.audio}`,
    )).data);
    const headers = headersOf(body.headers);
    const streams = list(body.sources).map((s) =>
      stream(`${origin} ${server}`, q.audio, s.url, kind(text(s.url), s.type), s, tracks(body.tracks), headers));
    return { streams, intro: skip(body.intro), outro: skip(body.outro) };
  }));
  return merge(answers);
};

async function aniwatchId(ask: Ask, anilistId: number, titles?: () => Promise<string[]>) {
  const key = `aniwatch-id:${anilistId}`;
  const saved = memory.get(key);
  if (saved && saved.until > Date.now()) return saved.value as string;
  for (const title of (await titles?.().catch(() => [])) ?? []) {
    if (!title) continue;
    const found = list(object(object(await ask(`/api/v2/hianime/search?q=${encodeURIComponent(title)}`)).data).animes)
      .slice(0, 5);
    for (const anime of found) {
      const info = object(object(object(object(await ask(
        `/api/v2/hianime/anime/${encodeURIComponent(text(anime.id))}`, LIST_SECONDS,
      )).data).anime).info);
      if (sameNumber(info.anilistId, anilistId)) {
        memory.set(key, { value: text(anime.id), until: Date.now() + LIST_SECONDS * 1000 });
        return text(anime.id);
      }
    }
  }
  return "";
}

/** The provider entries of an episodes answer: under "providers" (kitsune_replica, Miruro, Kuhi) or at the top level (Anivexa). */
function providerEpisodes(body: Raw, audio: Audio, n: number) {
  const wrapped = object(body.providers);
  const entries = Object.keys(wrapped).length
    ? Object.entries(wrapped)
    : Object.entries(body).filter(([key]) => !["page", "type", "mappings", "_unknownProviders"].includes(key));
  return entries
    .map(([provider, value]) => ({
      provider,
      episode: list(object(object(value).episodes)[audio]).find((e) => sameNumber(e.number, n)),
    }))
    .filter((p) => p.episode && text(p.episode.id).includes("watch/"));
}

/** kitsune_replica, Miruro-API and Anivexa: /episodes/{id} → the episode ID "watch/{p}/{id}/{sub|dub}/{p}-{n}" → GET /{ID}.
 * MAX_PROVIDERS at the same time; when none of them gives a stream, the next ones. `proxy`: see proxied(). */
const watchPathVia = (proxy: boolean): Format => async (ask, q, origin) => {
  const all = providerEpisodes(object(await ask(`/episodes/${q.anilistId}`, LIST_SECONDS)), q.audio, q.episode);
  ask.note(all.length ? `providers with ${q.audio} episode ${q.episode}: ${all.map((p) => p.provider).join(", ")}`
    : `no provider has ${q.audio} episode ${q.episode} in /episodes/${q.anilistId}`);
  let answer: EpisodeAnswer = EMPTY;
  for (let i = 0; i < all.length && !answer.streams.some(Boolean); i += MAX_PROVIDERS) {
    answer = merge(await Promise.allSettled(all.slice(i, i + MAX_PROVIDERS).map(async ({ provider, episode }) => {
      const path = text(episode!.id).replace(/^\/+/, "");
      const body = object(await ask(`/${path.split("/").map(encodeURIComponent).join("/")}`));
      return watchAnswer(body, `${origin} ${provider}`, q.audio, proxy ? proxyList(ask) : null, provider);
    })));
  }
  return answer;
};
const watchPath = watchPathVia(false);

/** kitsune_replica /proxy?url=&referer=&headers=&playlist_key=: it sends the Referer, decrypts the Flix manifests (playlist_key)
 * and rewrites each line of the m3u8 to itself. It reads the whole answer in memory and has no Range: not for MP4. */
const SIGNED_SECONDS = 6 * 3600; // a signed video link works 6 hours (a long episode, a pause)

function proxied(proxy: Proxy, url: string, headers: Record<string, string>, playlistKey = "") {
  const params = new URLSearchParams({ url });
  const rest = { ...headers };
  const referer = rest.Referer || rest.referer;
  delete rest.Referer;
  delete rest.referer;
  if (referer) params.set("referer", referer);
  if (Object.keys(rest).length) params.set("headers", JSON.stringify(rest));
  if (playlistKey) params.set("playlist_key", playlistKey);
  if (!proxy.key) return `${proxy.base}?${params}`;
  // Protected server: the gateway accepts the link only with this signature (HMAC of the path and the query).
  params.set("exp", String(Math.floor(Date.now() / 1000) + SIGNED_SECONDS));
  const signed = `${new URL(proxy.base).pathname}?${params}`;
  return `${proxy.base}?${params}&sig=${createHmac("sha256", proxy.key).update(signed).digest("base64url")}`;
}

/** The name of a server button: "Provider · server of the provider" (two providers often both call a stream "HD-2"). */
function serverName(provider: string, server: string, fallback: string) {
  const who = provider ? provider.charAt(0).toUpperCase() + provider.slice(1) : "";
  return who ? (server ? `${who} · ${server}` : who) : server || fallback;
}

function watchAnswer(body: Raw, origin: string, audio: Audio, proxies: Proxy[] | null = null, provider = ""): EpisodeAnswer {
  const headers = headersOf(body.headers);
  const top = tracks(body.subtitles);
  const streams = [...list(body.streams)]
    .sort((a, b) => Number(a.priority ?? 0) - Number(b.priority ?? 0))
    .map((s) => {
      const named = { ...s, server: serverName(provider, text(s.server), origin) };
      const found = stream(origin, audio, s.url, kind(text(s.url), s.type), named, [...tracks(s.subtitles), ...top], headers);
      if (!proxies || !proxies.length || !found || found.type !== "hls") return found;
      return {
        ...found, headers: {},
        url: proxied(nextProxy(proxies), found.url, found.headers, text(s.playlist_key)),
        subtitles: found.subtitles.map((t) => ({ ...t, url: proxied(nextProxy(proxies), t.url, found.headers) })),
      };
    });
  const first = list(body.streams)[0] ?? {};
  return { streams, intro: skip(body.intro) ?? skip(first.intro), outro: skip(body.outro) ?? skip(first.outro) };
}

/** Kuhi API: /anime/extract/{id}?e={n}&type={sub|dub}. The server chooses the provider. */
const kuhi: Format = async (ask, q, origin) => {
  const body = object(await ask(`/anime/extract/${q.anilistId}?e=${q.episode}&type=${q.audio}`));
  return watchAnswer(body, text(body.provider) ? `${origin} ${text(body.provider)}` : origin, q.audio, null, text(body.provider));
};

const FORMATS: Record<string, Format> = {
  anify, consumet, aniwatch, kuhi, kitsune_replica: watchPathVia(true), miruro: watchPath, anivexa: watchPath,
};

/** The video formats that this kit can read. */
export const READABLE_FORMATS = Object.keys(FORMATS);

// --- Asking ------------------------------------------------------------------------------------------------------

const memory = new Map<string, { value: unknown; until: number }>();

const LOG = process.env.REPLICA_LOG !== "off";

/** The calls of one replica. Each request and note goes into the trace and (full address) into the server log. */
function asker(replica: Replica, trace: TraceEntry[]): Ask {
  const root = replica.url.replace(/\/+$/, "");
  const who = { replica: replica.name, format: replica.format };
  const say = (entry: TraceEntry, line: string, problem = false) => {
    trace.push(entry);
    if (LOG) (problem ? console.warn : console.info)(`[replicas] ${replica.name} (${replica.format}) ${line}`);
  };
  const ask = async (path: string, seconds?: number) => {
    const address = root + path;
    const saved = seconds ? memory.get(address) : undefined;
    if (saved && saved.until > Date.now()) {
      say({ ...who, path, status: "memory", ms: 0 }, `GET ${address} -> from memory`);
      return saved.value;
    }
    const start = Date.now();
    let response: Response;
    try {
      response = await fetch(address, {
        cache: "no-store", signal: AbortSignal.timeout(TIMEOUT),
        ...(replica.key ? { headers: { Authorization: `Bearer ${replica.key}` } } : {}),
      });
    } catch (error) {
      const reason = error instanceof Error ? error.message : String(error);
      say({ ...who, path, status: "error", ms: Date.now() - start, note: reason }, `GET ${address} -> ERROR ${reason}`, true);
      throw error;
    }
    const ms = Date.now() - start;
    const body = await response.text();
    if (!response.ok) {
      const preview = body.slice(0, 200).replace(/\s+/g, " ");
      say({ ...who, path, status: response.status, ms, note: preview }, `GET ${address} -> ${response.status} ${ms}ms ${preview}`, true);
      throw new Error(`${response.status} ${path}`);
    }
    let value: unknown;
    try {
      value = JSON.parse(body);
    } catch {
      say({ ...who, path, status: response.status, ms, note: "not JSON" }, `GET ${address} -> ${response.status} ${ms}ms NOT JSON: ${body.slice(0, 120)}`, true);
      throw new Error(`not JSON ${path}`);
    }
    say({ ...who, path, status: response.status, ms }, `GET ${address} -> ${response.status} ${ms}ms`);
    if (seconds) {
      if (memory.size > 2000) memory.clear();
      memory.set(address, { value, until: Date.now() + seconds * 1000 });
    }
    return value;
  };
  return Object.assign(ask, {
    root,
    key: replica.key ?? "",
    note: (text: string) => say({ ...who, note: text }, text),
  });
}

function merge(answers: PromiseSettledResult<EpisodeAnswer>[]): EpisodeAnswer {
  const done = answers.flatMap((a) => (a.status === "fulfilled" ? [a.value] : []));
  return {
    streams: done.flatMap((a) => a.streams),
    intro: done.map((a) => a.intro).find(Boolean) ?? null,
    outro: done.map((a) => a.outro).find(Boolean) ?? null,
  };
}

/** One episode from all the replicas of this website (not cleaned yet: see cleanStreams). A replica that fails
 * gives nothing; the others still answer. */
export async function replicaEpisode(question: EpisodeQuestion, replicas = replicasFromEnv()): Promise<EpisodeAnswer> {
  const q = { ...question, audio: question.audio ?? "sub" };
  const trace: TraceEntry[] = [];
  if (LOG) console.info(`[replicas] episode ${q.episode} (${q.audio}) of AniList ${q.anilistId}: ${replicas.length} replica(s)`);
  if (!replicas.length) trace.push({ replica: "-", format: "-", note: "no replica: CMS_REPLICAS is empty (CMS → API links)" });
  const answers = await Promise.allSettled(
    replicas.map(async (replica) => {
      const ask = asker(replica, trace);
      const format = FORMATS[replica.format];
      if (!format) {
        ask.note(`this kit cannot read the format "${replica.format}"`);
        return EMPTY;
      }
      try {
        const answer = await format(ask, q, replica.name);
        const playable = answer.streams.filter(Boolean).length;
        ask.note(`result: ${playable} stream(s)`);
        return answer;
      } catch (error) {
        ask.note(`failed: ${error instanceof Error ? error.message : String(error)}`);
        throw error;
      }
    }),
  );
  return { ...merge(answers), trace };
}

/** Only the streams (the older call). */
export async function replicaStreams(anilistId: number, episode: number, replicas = replicasFromEnv()) {
  return (await replicaEpisode({ anilistId, episode }, replicas)).streams;
}

/** One clean list: https only, one option for each address, subtitles merged, each server name once. */
export function cleanStreams(items: (CleanStream | null)[]): CleanStream[] {
  const byUrl = new Map<string, CleanStream>();
  for (const item of items) {
    if (!item || !item.url.startsWith("https://")) continue;
    const key = item.url.trim().replace(/\/+$/, "").toLowerCase();
    const old = byUrl.get(key);
    if (!old) {
      byUrl.set(key, { ...item, subtitles: [...item.subtitles] });
      continue;
    }
    for (const track of item.subtitles) {
      if (!old.subtitles.some((t) => t.url === track.url)) old.subtitles.push(track);
    }
  }
  const names = new Map<string, number>();
  return [...byUrl.values()].map((s) => {
    const count = (names.get(s.server) ?? 0) + 1;
    names.set(s.server, count);
    return {
      ...s,
      server: count > 1 ? `${s.server} ${count}` : s.server,
      subtitles: s.subtitles.filter((t) => t.url.startsWith("https://")),
    };
  });
}
