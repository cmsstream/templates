"use client";

import { useSite } from "@/components/site-context";

import Loading from "@/app/loading";
import parse from "html-react-parser";
import { ROUTES } from "@/constants/routes";

import AnimeCard from "@/components/anime-card";
import { useAnimeStore } from "@/store/anime-store";

import EpisodePlaylist from "@/components/episode-playlist";
import Select, { ISelectOptions } from "@/components/common/select";
import {
  Ban,
  BookmarkCheck,
  CheckCheck,
  Hand,
  TvMinimalPlay,
} from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { useGetAnimeDetails } from "@/query/get-anime-details";
import React, { ReactNode, useEffect, useMemo, useState } from "react";
import AnimeCarousel from "@/components/anime-carousel";
import { IAnime } from "@/types/anime";
import useBookMarks from "@/hooks/use-get-bookmark";
import { toast } from "sonner";
import { useGetAllEpisodes } from "@/query/get-all-episodes";

type Props = {
  children: ReactNode;
};

const Layout = (props: Props) => {
  const { t } = useSite();
  const searchParams = useSearchParams();
  const { setAnime, setSelectedEpisode } = useAnimeStore();
  const router = useRouter();

  const currentAnimeId = useMemo(
    () => searchParams.get("anime"),
    [searchParams],
  );
  const episodeId = searchParams.get("episode");

  const epNumberParam = searchParams.get("ep");
  const currentEpNum = epNumberParam ? Number(epNumberParam) : 1;

  const [animeId, setAnimeId] = useState<string | null>(currentAnimeId);

  useEffect(() => {
    if (currentAnimeId !== animeId) {
      setAnimeId(currentAnimeId);
    }
  }, [currentAnimeId, animeId]);

  const { data: anime, isLoading } = useGetAnimeDetails(animeId as string);

  useEffect(() => {
    if (anime) {
      setAnime(anime);
    }
  }, [anime, setAnime]);

  useEffect(() => {
    if (!animeId && typeof window !== "undefined") {
      router.push(ROUTES.HOME);
    }
  }, [animeId, router]);

  const normalizeStatus = (s?: string) =>
    s ? s.toLowerCase().replace(/_/g, " ").trim() : "";

  const { bookmarks, createOrUpdateBookMark } = useBookMarks({
    animeID: currentAnimeId as string,
    page: 1,
    per_page: 1,
  });
  const [selected, setSelected] = useState<string>("");

  useEffect(() => {
    if (bookmarks?.[0]?.status) {
      setSelected(normalizeStatus(bookmarks[0].status));
    }
  }, [bookmarks]);

  const SelectOptions: ISelectOptions[] = [
    {
      label: t.watching,
      value: "watching",
      icon: TvMinimalPlay,
    },
    {
      label: t.planToWatch,
      value: "plan to watch",
      icon: BookmarkCheck,
    },
    {
      label: t.onHold,
      value: "on hold",
      icon: Hand,
    },
    {
      label: t.completed,
      value: "completed",
      icon: CheckCheck,
    },
    {
      label: t.dropped,
      value: "dropped",
      icon: Ban,
    },
  ];

  const handleSelect = async (value: string) => {
    if (!anime?.anime.info.name || !anime?.anime.info.poster) return;
    const previousSelected = selected;
    setSelected(value);

    try {
      await createOrUpdateBookMark(
        currentAnimeId as string,
        anime?.anime.info.name!,
        anime?.anime.info.poster!,
        value,
      );
    } catch (error) {
      console.log(error);
      setSelected(previousSelected);
      toast.error(t.errorAddingToList, { style: { background: "red" } });
    }
  };

  const { data: episodes, isLoading: episodeLoading } = useGetAllEpisodes(
    animeId as string,
  );

  // Auto-resolve episode ID if only episode number (ep) is in query or if no episode parameter exists
  useEffect(() => {
    if (episodes?.episodes?.length) {
      if (episodeId) {
        setSelectedEpisode(episodeId);
      } else {
        const epNum = epNumberParam ? Number(epNumberParam) : 1;
        const matchedEp =
          episodes.episodes.find((e) => e.number === epNum) || episodes.episodes[0];
        if (matchedEp?.episodeId) {
          setSelectedEpisode(matchedEp.episodeId);
          if (typeof window !== "undefined") {
            const url = new URL(window.location.href);
            url.searchParams.set("episode", matchedEp.episodeId);
            window.history.replaceState({}, "", url.toString());
          }
        }
      }
    }
  }, [episodes, episodeId, epNumberParam, setSelectedEpisode]);

  if (isLoading) return <Loading />;

  const info = anime?.anime.info;

  return (
    info && (
      <div className="w-full pb-16 pt-14 lg:pt-0">
        {/* ani-fire: the player on a full-width band (the second surface color of the style), then the information and the episodes in two columns. */}
        <div className="bg-secondary px-0 py-0 sm:px-6 sm:py-6">
          <div className="mx-auto w-full max-w-5xl">{props.children}</div>
        </div>
        <div className="mx-auto mt-8 grid w-full max-w-[1400px] grid-cols-1 gap-8 px-4 sm:px-8 lg:grid-cols-[minmax(0,1fr)_380px]">
          <div className="min-w-0 space-y-8">
            <section className="flex gap-4" aria-labelledby="watch-title">
              <AnimeCard title={info.name} poster={info.poster} displayDetails={false} className="w-20 shrink-0 sm:w-28"
                href={ROUTES.ANIME_DETAILS + "/" + info.id} />
              <div className="min-w-0 space-y-3">
                <h1 id="watch-title" className="text-2xl font-black tracking-tight md:text-3xl">{info.name}</h1>
                <div className="w-full max-w-xs">
                  <Select placeholder={t.addToList} value={selected || normalizeStatus(bookmarks?.[0]?.status)}
                    options={SelectOptions} onChange={handleSelect} />
                </div>
                <div className="line-clamp-4 max-w-[72ch] text-sm leading-relaxed text-[var(--kit-muted)]">{parse((info.description as string) || "")}</div>
              </div>
            </section>
            <AnimeCarousel title={t.relations} anime={anime?.relatedAnimes as IAnime[]} />
            <AnimeCarousel title={t.recommended} anime={anime?.recommendedAnimes as IAnime[]} />
          </div>
          {episodes && (
            <div className="min-w-0 lg:sticky lg:top-6 lg:h-fit">
              <EpisodePlaylist
                animeId={animeId as string}
                title={!!info.name ? info.name : (anime?.anime.moreInfo.japanese as string)}
                subOrDub={info.stats.episodes}
                episodes={episodes}
                isLoading={episodeLoading}
                bookmarks={bookmarks}
              />
            </div>
          )}
        </div>
      </div>
    )
  );
};
export default Layout;
