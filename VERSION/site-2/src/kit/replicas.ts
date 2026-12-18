// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// Template adapter: the replicas (our servers) of this website → one clean list of video options.
//   1. The CMS writes the API links of this website in CMS_REPLICAS (name, format, url). template.json "replicas"
//      lists the formats that this template can read.
//   2. replicaStreams() asks each replica in its own format (CMS/docs/research/AGGREGATOR_CONTRACTS.md).
//   3. cleanStreams() keeps https videos only, removes duplicate addresses, merges subtitles, names each server once.
// Server code only: the browser never sees the addresses of our servers.

export type CleanTrack = { url: string; language: string; label: string };
export type CleanStream = {
  url: string; type: "hls" | "mp4" | "embed"; quality: string; server: string; language: string;
  subtitles: CleanTrack[]; origin: string;
};
export type Replica = { name: string; format: string; url: string };

type Raw = Record<string, unknown>;
const TIMEOUT = 8_000;

export function replicasFromEnv(): Replica[] {
  try {
    const list = JSON.parse(process.env.CMS_REPLICAS || "[]");
    return Array.isArray(list) ? list.filter((r) => r && typeof r.url === "string" && typeof r.format === "string") : [];
  } catch {
    return [];
  }
}

const text = (value: unknown) => (typeof value === "string" ? value : value == null ? "" : String(value));
const list = (value: unknown): Raw[] => (Array.isArray(value) ? value.filter((v) => v && typeof v === "object") : []);

function kind(url: string, type?: unknown, isM3U8?: unknown): CleanStream["type"] | null {
  const t = text(type).toLowerCase();
  if (t === "embed") return "embed";
  if (t === "mp4") return "mp4";
  if (t === "hls" || t === "m3u8" || isM3U8 === true || /\.m3u8(\?|$)/i.test(url)) return "hls";
  if (/\.mp4(\?|$)/i.test(url)) return "mp4";
  return null; // dash and unknown types are not playable here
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

function stream(origin: string, url: unknown, type: CleanStream["type"] | null, extra: Raw, subtitles: CleanTrack[]): CleanStream | null {
  const address = text(url);
  if (!address || !type) return null;
  return {
    url: address, type, quality: text(extra.quality), server: text(extra.server) || origin,
    language: text(extra.language), subtitles, origin,
  };
}

/** The request path and the reader of each format. */
const FORMATS: Record<string, { path: (a: number, n: number) => string; read: (body: Raw, origin: string) => (CleanStream | null)[] }> = {
  anify: {
    path: (a, n) => `/sources?id=${a}&episodeNumber=${n}&providerId=cms&watchId=${a}-${n}&subType=sub`,
    read: (b, o) => list(b.sources).map((s) => stream(o, s.url, kind(text(s.url)), s, tracks(b.subtitles))),
  },
  kitsune: {
    path: (a, n) => `/watch/cms/${a}/sub/cms-${n}`,
    read: (b, o) => list(b.streams).map((s) => stream(o, s.url, kind(text(s.url), s.type), s, tracks(b.subtitles))),
  },
  consumet: {
    path: (a, n) => `/meta/anilist/watch/${a}-episode-${n}`,
    read: (b, o) => [
      ...list(b.sources).map((s) => stream(o, s.url, kind(text(s.url), undefined, s.isM3U8), s, tracks(b.subtitles))),
      b.embedURL ? stream(o, b.embedURL, "embed", {}, []) : null,
    ],
  },
  aniwatch: {
    path: (a, n) => `/api/v2/hianime/episode/sources?animeEpisodeId=anilist-${a}?ep=${n}&server=hd-1&category=sub`,
    read: (b, o) => {
      const data = (b.data ?? {}) as Raw;
      return list(data.sources).map((s) => stream(o, s.url, kind(text(s.url), s.type), s, tracks(data.tracks)));
    },
  },
  miruro: {
    path: (a, n) => `/watch/cms/${a}/sub/cms-${n}`,
    read: (b, o) => list(b.streams).map((s) => stream(o, s.url, kind(text(s.url), s.type), s, tracks(b.subtitles))),
  },
  anivexa: {
    path: (a, n) => `/watch/cms/${a}/sub/cms-${n}`,
    read: (b, o) => list(b.streams).map((s) =>
      stream(o, s.url, kind(text(s.url), s.type), s, [...tracks(s.subtitles), ...tracks(b.subtitles)])),
  },
  kuhi: {
    path: (a, n) => `/anime/extract/${a}?e=${n}&type=sub`,
    read: (b, o) => list(b.streams).map((s) =>
      stream(o, s.url, kind(text(s.url), s.type), s, [...tracks(s.subtitles), ...tracks(b.subtitles)])),
  },
};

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

/** The streams of one episode from all the available replicas of this version (not yet cleaned). */
export async function replicaStreams(anilistId: number, episode: number, replicas = replicasFromEnv()) {
  const answers = await Promise.allSettled(
    replicas.map(async (replica) => {
      const format = FORMATS[replica.format];
      if (!format) return [];
      const response = await fetch(replica.url.replace(/\/+$/, "") + format.path(anilistId, episode), {
        cache: "no-store", signal: AbortSignal.timeout(TIMEOUT),
      });
      if (!response.ok) return [];
      return format.read((await response.json()) as Raw, replica.name);
    }),
  );
  return answers.flatMap((a) => (a.status === "fulfilled" ? a.value : []));
}
