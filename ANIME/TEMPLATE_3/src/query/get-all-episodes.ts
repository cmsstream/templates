import { GET_ALL_EPISODES } from "@/constants/query-keys";
import { api } from "@/lib/api";
import { Episode, IEpisodes } from "@/types/episodes";
import { EpisodeResponse, NextAiringEpisode } from "@/types/miruro-api";
import { useQuery } from "@tanstack/react-query";

export interface IEpisodesData extends IEpisodes {
  rawResponse?: EpisodeResponse;
  availableProviders?: string[];
  nextAiringEpisode?: NextAiringEpisode | null;
}

/** The episode list: the numbers come from AniList; the videos come from the CMS on the watch page. */
const getAllEpisodes = async (animeId: string): Promise<IEpisodesData> => {
  const { data } = await api.get<EpisodeResponse>(`/episodes/${animeId}`);
  const items = data?.providers?.cms?.episodes?.sub ?? [];
  const episodes: Episode[] = items.map((ep: { id: string; number: number; title?: string; filler?: boolean }) => ({
    title: ep.title || `Episode ${ep.number}`,
    episodeId: ep.id,
    number: Number(ep.number),
    isFiller: Boolean(ep.filler),
    hasSub: true,
    hasDub: false,
  }));
  return {
    totalEpisodes: episodes.length,
    episodes,
    rawResponse: data,
    availableProviders: ["cms"],
    nextAiringEpisode: data?.mappings?.nextAiringEpisode || null,
  };
};

export const useGetAllEpisodes = (animeId: string) =>
  useQuery({
    queryFn: () => getAllEpisodes(animeId),
    queryKey: [GET_ALL_EPISODES, animeId],
    enabled: !!animeId,
  });
