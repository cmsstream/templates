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
  embeds: { url: string; server: string; language: string }[];
  links: { url: string; server: string; language: string }[];
  intro: { start: number; end: number };
  outro: { start: number; end: number };
};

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

const getEpisodeData = async (episodeId: string, language: string): Promise<EpisodeData> => {
  const { anilistId, audio, number } = parseEpisodeId(episodeId);
  const { data } = await api.get<WatchAnswer>(`/watch/${anilistId}/${number}`, {
    params: { audio, ...(language ? { language } : {}) },
  });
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

export const useGetEpisodeData = (episodeId: string, language = "", enabled = true) =>
  useQuery({
    queryFn: () => getEpisodeData(episodeId, language),
    queryKey: [GET_EPISODE_DATA, episodeId, language],
    refetchOnWindowFocus: false,
    retry: false,
    enabled: !!episodeId && enabled,
  });
