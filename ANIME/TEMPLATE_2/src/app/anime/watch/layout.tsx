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
  const related = (anime?.relatedAnimes as IAnime[] | undefined)?.filter((a) => a?.id) ?? [];

  return (
    info && (
      <div className="w-full space-y-8 px-4 pb-20 pt-[88px] lg:px-6">
        {/* Anistream: episodes on the left (wide screens), the player in the middle, related titles on the right. */}
        <div className="grid w-full grid-cols-1 gap-5 xl:grid-cols-[300px_minmax(0,1fr)_300px]">
          <div className="min-w-0 xl:order-2">{props.children}</div>
          {episodes && (
            <div className="min-w-0 xl:order-1 xl:max-h-[calc(100vh-110px)] xl:overflow-y-auto">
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
          {related.length > 0 && (
            <section className="min-w-0 xl:order-3" aria-labelledby="watch-related">
              <h2 id="watch-related" className="mb-2 text-xl font-bold">{t.relations}</h2>
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-1">
                {related.slice(0, 6).map((a) => (
                  <li key={a.id}>
                    <a href={`${ROUTES.ANIME_DETAILS}/${a.id}`} className="kit-card grid grid-cols-[50px_1fr] items-center gap-3 p-2 hover:bg-secondary">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={a.poster} alt="" loading="lazy" width={50} height={65} className="h-[65px] w-[50px] rounded-[calc(var(--kit-radius)*0.5)] object-cover" />
                      <span className="min-w-0">
                        <span className="mb-1 line-clamp-2 text-sm leading-snug">{a.name}</span>
                        <span className="text-xs text-[var(--kit-muted)]">{a.type}</span>
                      </span>
                    </a>
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>

        {/* Anistream: the information of the title under the player. */}
        <section className="flex flex-col gap-5 sm:flex-row xl:gap-6" aria-labelledby="watch-title">
          <AnimeCard
            title={info.name}
            poster={info.poster}
            displayDetails={false}
            className="!w-[142px] shrink-0 xl:!w-[195px]"
            href={ROUTES.ANIME_DETAILS + "/" + info.id}
          />
          <div className="flex min-w-0 flex-col gap-3">
            <h1 id="watch-title" className="text-xl font-bold md:text-2xl">{info.name}</h1>
            {anime?.anime.moreInfo.japanese && (
              <p className="-mt-2 text-sm italic text-[var(--kit-muted)]">{anime.anime.moreInfo.japanese}</p>
            )}
            <div className="max-w-xs">
              <Select
                placeholder={t.addToList}
                value={selected || normalizeStatus(bookmarks?.[0]?.status)}
                options={SelectOptions}
                onChange={handleSelect}
              />
            </div>
            <div className="text-sm leading-relaxed">{parse((info.description as string) || "")}</div>
          </div>
        </section>

        <AnimeCarousel title={t.recommended} anime={anime?.recommendedAnimes as IAnime[]} />
      </div>
    )
  );
};
export default Layout;
