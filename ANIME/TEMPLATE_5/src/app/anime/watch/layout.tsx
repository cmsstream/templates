"use client";

import { useSite } from "@/components/site-context";

import Loading from "@/app/loading";
import parse from "html-react-parser";
import { ROUTES } from "@/constants/routes";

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
  const epParam = searchParams.get("ep");

  return (
    info && (
      <div className="mx-auto w-full max-w-5xl space-y-8 px-4 pb-16 pt-28 sm:px-6 md:pt-20">
        {/* anirohi: the title line above the player, in a narrow centered column. */}
        <header className="flex flex-wrap items-baseline justify-between gap-3">
          <h1 className="min-w-0 font-[family-name:var(--font-heading)] text-2xl leading-tight md:text-4xl">
            <a href={ROUTES.ANIME_DETAILS + "/" + info.id} className="hover:text-[var(--brand)]">{info.name}</a>
            {epParam && <span className="text-[var(--kit-muted)]"> / {t.episode} {epParam}</span>}
          </h1>
          <div className="w-full sm:w-60">
            <Select placeholder={t.addToList} value={selected || normalizeStatus(bookmarks?.[0]?.status)}
              options={SelectOptions} onChange={handleSelect} />
          </div>
        </header>
        <div className="min-w-0">{props.children}</div>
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
        <div className="max-w-[68ch] text-sm leading-relaxed text-[var(--kit-muted)]">{parse((info.description as string) || "")}</div>
        <AnimeCarousel title={t.relations} anime={anime?.relatedAnimes as IAnime[]} />
        <AnimeCarousel title={t.recommended} anime={anime?.recommendedAnimes as IAnime[]} />
      </div>
    )
  );
};
export default Layout;
