import { GET_EPISODE_DATA } from "@/constants/query-keys";
import { api } from "@/lib/api";
import { IEpisodeSource } from "@/types/episodes";
import { useQuery } from "@tanstack/react-query";

type WatchAnswer = {
  cmsId?: number;
  streams: {
    url: string; type: string; server: string; language: string; test: boolean; referer?: string;
    subtitles: { language: string; url: string }[];
  }[];
  embeds: { url: string; server: string; language: string; country?: string }[];
  links: { url: string; server: string; language: string }[];
  intro: { start: number; end: number };
  outro: { start: number; end: number };
  trace?: { replica: string; format: string; path?: string; status?: number | string; ms?: number; note?: string }[];
};

/** The calls to the replicas (our servers) for this episode, in the browser console (F12 → Console). */
function logTrace(anilistId: number, number: number, audio: string, data: WatchAnswer) {
  const trace = data.trace ?? [];
  const title = `[replicas] AniList ${anilistId} episode ${number} (${audio}): ${data.streams.length} stream(s), ${data.embeds.length} embed(s)`;
  const problem = !data.streams.length || trace.some((t) => t.status === "error" || (typeof t.status === "number" && t.status >= 400));
  console.groupCollapsed(`%c${title}`, problem ? "color:#dc2626" : "color:#16a34a");
  console.table(trace.map((t) => ({ replica: t.replica, format: t.format, call: t.path ?? "", status: t.status ?? "", ms: t.ms ?? "", note: t.note ?? "" })));
  console.groupEnd();
}

export type EpisodeData = IEpisodeSource & {
  cmsId: number;
  embeds: WatchAnswer["embeds"];
  links: WatchAnswer["links"];
  test: boolean;
};

/** episodeId: "watch/cms/{anilistId}/{sub|dub}/{number}". */
export const parseEpisodeId = (episodeId: string) => {
  const parts = episodeId.replace(/^\//, "").split("/");
  return { anilistId: Number(parts[2]) || 0, audio: parts[3] === "dub" ? "dub" : "sub", number: Number(parts[4]) || 0 };
};

const getEpisodeData = async (episodeId: string, language: string, direct = false): Promise<EpisodeData> => {
  const { anilistId, audio, number } = parseEpisodeId(episodeId);
  // Embed-first: the first answer has the embeds (no extraction); direct=1 asks the finder and the signed streams.
  const { data } = await api.get<WatchAnswer>(`/watch/${anilistId}/${number}`, {
    params: { audio, ...(language ? { language } : {}), ...(direct ? { direct: "1" } : {}) },
  });
  logTrace(anilistId, number, audio, data);
  const seen = new Set<string>();
  const subtitles = data.streams
    .flatMap((s) => s.subtitles)
    .filter((sub) => !seen.has(sub.url) && seen.add(sub.url))
    .map((sub, i) => ({ lang: sub.language || `Subtitle ${i + 1}`, url: sub.url, default: i === 0 }));
  return {
    headers: { Referer: "" },
    subtitles,
    intro: data.intro,
    outro: data.outro,
    sources: data.streams.map((s) => ({ url: s.url, type: s.type, server: s.server, language: s.language, referer: s.referer })),
    anilistID: anilistId,
    malID: 0,
    cmsId: data.cmsId ?? 0,
    embeds: data.embeds,
    links: data.links,
    test: data.streams.some((s) => s.test),
  };
};

export const useGetEpisodeData = (episodeId: string, language = "", enabled = true, direct = false) =>
  useQuery({
    queryFn: () => getEpisodeData(episodeId, language, direct),
    queryKey: [GET_EPISODE_DATA, episodeId, language, direct],
    refetchOnWindowFocus: false,
    retry: false,
    enabled: !!episodeId && enabled,
  });
