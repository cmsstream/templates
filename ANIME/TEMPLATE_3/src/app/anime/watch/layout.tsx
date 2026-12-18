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
      <div className="mx-auto w-full max-w-6xl space-y-10 px-4 pb-16 pt-24 sm:px-6">
        {/* AniMovie "theater": the player wide in the middle, the title and the episodes under it. */}
        <div className="min-w-0">{props.children}</div>

        <section className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" aria-labelledby="watch-title">
          <div className="flex min-w-0 items-center gap-4">
            <AnimeCard title={info.name} poster={info.poster} displayDetails={false} className="w-16 shrink-0 sm:w-20"
              href={ROUTES.ANIME_DETAILS + "/" + info.id} />
            <div className="min-w-0">
              <h1 id="watch-title" className="text-xl font-bold tracking-tight md:text-3xl">{info.name}</h1>
              {anime?.anime.moreInfo.japanese && <p className="truncate text-sm text-[var(--kit-muted)]">{anime.anime.moreInfo.japanese}</p>}
            </div>
          </div>
          <div className="w-full sm:w-64">
            <Select placeholder={t.addToList} value={selected || normalizeStatus(bookmarks?.[0]?.status)}
              options={SelectOptions} onChange={handleSelect} />
          </div>
        </section>

        {episodes && (
          <EpisodePlaylist
            animeId={animeId as string}
            title={!!info.name ? info.name : (anime?.anime.moreInfo.japanese as string)}
            subOrDub={info.stats.episodes}
            episodes={episodes}
            isLoading={episodeLoading}
            bookmarks={bookmarks}
          />
        )}

        <details className="kit-card p-5">
          <summary className="cursor-pointer font-semibold">{t.description}</summary>
          <div className="mt-3 max-w-[70ch] text-sm leading-relaxed">{parse((info.description as string) || "")}</div>
        </details>

        <AnimeCarousel title={t.relations} anime={anime?.relatedAnimes as IAnime[]} />
        <AnimeCarousel title={t.recommended} anime={anime?.recommendedAnimes as IAnime[]} />
      </div>
    )
  );
};
export default Layout;
