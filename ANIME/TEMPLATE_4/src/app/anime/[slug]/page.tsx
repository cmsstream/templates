"use client";

import { useSite } from "@/components/site-context";
import React, { useState, useEffect } from "react";

import parse from "html-react-parser";
import AnimeCard from "@/components/anime-card";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import WatchButton from "@/components/watch-button";
import AnimeReviews from "@/components/anime-reviews";
import { useFavorites } from "@/kit/favorites";
import { IAnime } from "@/types/anime";
import AnimeCarousel from "@/components/anime-carousel";
import AnimeEpisodes from "@/components/anime-episodes";
import CharacterCard from "@/components/common/character-card";
import { ROUTES } from "@/constants/routes";
import WatchTrailer from "@/components/watch-trailer";
import Select, { ISelectOptions } from "@/components/common/select";
import {
  Ban,
  BookmarkCheck,
  CheckCheck,
  Hand,
  Heart,
  TvMinimalPlay,
} from "lucide-react";
import { useAnimeSlug } from "@/lib/slug";
import { useGetAnimeDetails } from "@/query/get-anime-details";
import Loading from "@/app/loading";
import { toast } from "sonner";
import useBookMarks from "@/hooks/use-get-bookmark";
import type { Words } from "@/kit/text";
import { ShareMenu } from "@/kit/share-menu";

const selectOptionsFor = (t: Words): ISelectOptions[] => [
  {
    value: "plan to watch",
    label: t.planToWatch,
    icon: BookmarkCheck,
  },
  {
    value: "watching",
    label: t.watching,
    icon: TvMinimalPlay,
  },
  {
    value: "completed",
    label: t.completed,
    icon: CheckCheck,
  },
  {
    value: "on hold",
    label: t.onHold,
    icon: Hand,
  },
  {
    value: "dropped",
    label: t.dropped,
    icon: Ban,
  },
];

const Page = () => {
  const { t } = useSite();
  const SelectOptions = selectOptionsFor(t);
  const slug = useAnimeSlug();
  const { data: anime, isLoading } = useGetAnimeDetails(slug);
  const { toggle: toggleFavorite, has: isFavorite } = useFavorites();
  const auth = true; // the lists stay in this browser: always available
  const { bookmarks, createOrUpdateBookMark } = useBookMarks({
    animeID: slug as string,
    page: 1,
    per_page: 1,
  });
  const normalizeStatus = (s?: string) =>
    s ? s.toLowerCase().replace(/_/g, " ").trim() : "";

  const [selected, setSelected] = useState(
    bookmarks?.[0]?.status ? normalizeStatus(bookmarks[0].status) : "",
  );

  useEffect(() => {
    const currentStatus = bookmarks?.[0]?.status;
    if (currentStatus) {
      const normalized = normalizeStatus(currentStatus);
      if (normalized !== selected) {
        setSelected(normalized);
      }
    }
  }, [bookmarks, selected]);

  const handleSelect = async (value: string) => {
    if (!auth) {
      return;
    }
    const previousSelected = selected;
    setSelected(value);

    try {
      await createOrUpdateBookMark(
        slug as string,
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

  if (isLoading || !anime) return <Loading />;
  const info = anime.anime.info;
  const more = anime.anime.moreInfo;
  const favoriteId = String(info.id);

  return (
    <div className="relative w-full pb-12 pt-20 lg:pt-8">
      {/* ani-fire: a faint banner band behind the top, then two columns: the sticky poster with the actions, and the
          information. */}
      <div className="absolute inset-x-0 top-0 -z-10 h-[420px] overflow-hidden" aria-hidden="true">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={info.bannerImage || info.poster} alt="" className="h-full w-full object-cover opacity-25 blur-sm" />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent to-background" />
      </div>
      <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-8 px-4 sm:px-8 lg:grid-cols-[280px_minmax(0,1fr)] lg:gap-12">
        <aside className="flex flex-col gap-4 sm:flex-row lg:sticky lg:top-8 lg:h-fit lg:flex-col">
          <AnimeCard title={info.name} poster={info.poster} href={`${ROUTES.ANIME_DETAILS}/${info.id}`} displayDetails={false}
            className="w-[160px] shrink-0 sm:w-[200px] lg:w-full" />
          <div className="flex flex-col gap-3">
            <WatchButton />
            <div className="flex flex-wrap items-center gap-2">
              {auth && (
                <Select placeholder={t.addToList} value={selected || normalizeStatus(bookmarks?.[0]?.status)}
                  options={SelectOptions} onChange={handleSelect} placeholderIcon={Heart} />
              )}
              <button
                type="button"
                onClick={() => toggleFavorite({ id: favoriteId, title: info.name, poster: info.poster })}
                aria-pressed={isFavorite(favoriteId)}
                aria-label={isFavorite(favoriteId) ? t.removeFavorite : t.addFavorite}
                title={isFavorite(favoriteId) ? t.removeFavorite : t.addFavorite}
                className="inline-grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border hover:bg-secondary"
              >
                <Heart className="h-5 w-5" fill={isFavorite(favoriteId) ? "var(--brand)" : "none"}
                  stroke={isFavorite(favoriteId) ? "var(--brand)" : "currentColor"} aria-hidden />
              </button>
              <ShareMenu t={t} title={info.name} compact
                className="inline-grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border hover:bg-secondary" />
            </div>
            <WatchTrailer videoHref={info.promotionalVideos[0]?.source} />
          </div>
        </aside>

        <div className="min-w-0 space-y-8">
          <header className="space-y-3">
            <h1 id="anime-title" className="text-3xl font-black leading-tight tracking-tight md:text-5xl">{info.name}</h1>
            {more.japanese && <p className="text-[var(--kit-muted)]">{more.japanese}</p>}
            <p className="flex flex-wrap gap-x-5 gap-y-1 text-sm">
              {[info.stats.type, more.premiered, info.stats.duration, more.malscore && `${more.malscore}%`].filter(Boolean).map((v) => (
                <span key={v} className="font-semibold">{v}</span>
              ))}
            </p>
          </header>
          <div className="max-w-[72ch] leading-relaxed">{parse(info.description || "")}</div>
          <dl className="grid grid-cols-1 gap-px overflow-hidden rounded-[var(--kit-radius)] border border-border bg-border sm:grid-cols-2 xl:grid-cols-3">
            {[[t.aired, more.aired], [t.status, more.status], [t.studios, more.studios], [t.rating, info.stats.rating],
              [t.episodes, info.stats.episodes?.sub ? String(info.stats.episodes.sub) : ""], [t.genres, more.genres.join(", ")]]
              .filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="bg-background p-4">
                  <dt className="text-xs text-[var(--kit-muted)]">{k}</dt>
                  <dd className="mt-1 font-semibold">{v}</dd>
                </div>
              ))}
          </dl>
        <Tabs defaultValue="overview" className="w-full">
          <TabsList className="flex h-fit w-fit max-w-full items-center justify-start overflow-x-auto text-2xl">
            <TabsTrigger
              value="overview"
              className="md:text-2xl text-lg font-semibold"
            >
              {t.overview}
            </TabsTrigger>

            <TabsTrigger
              value="episodes"
              className="md:text-2xl text-lg font-semibold"
            >
              {t.episodes}
            </TabsTrigger>
            {anime.anime.info.charactersVoiceActors.length > 0 && (
              <TabsTrigger
                value="characters"
                className="md:text-2xl text-lg font-semibold"
              >
                {t.characters}
              </TabsTrigger>
            )}
            {anime.seasons.length > 0 && (
              <TabsTrigger
                value="relations"
                className="md:text-2xl text-lg font-semibold"
              >
                {t.relations}
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="overview" className="mt-6 w-full">
            <AnimeReviews animeId={String(info.id)} />
          </TabsContent>

          <TabsContent
            value="relations"
            className="w-full flex flex-col gap-5 "
          >
            <h3 className="text-xl font-semibold">{t.relations}</h3>
            <div className="grid lg:grid-cols-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-7 w-full gap-5 content-center">
              {anime.seasons.map((relation, idx) => {
                return (
                  !relation.isCurrent && (
                    <AnimeCard
                      key={idx}
                      title={relation.name}
                      subTitle={relation.title}
                      poster={relation.poster}
                      className="self-center justify-self-center"
                      href={`${ROUTES.ANIME_DETAILS}/${relation.id}`}
                    />
                  )
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="episodes" className="flex flex-col gap-5">
            <AnimeEpisodes animeId={anime.anime.info.id} />
          </TabsContent>
          {!!anime.anime.info.charactersVoiceActors.length && (
            <TabsContent
              value="characters"
              className="w-full flex flex-col gap-5 "
            >
              <h3 className="text-xl font-semibold">{t.animeCharacters}</h3>
              <div className="grid lg:grid-cols-5 grid-cols-2 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6 2xl:grid-cols-7 w-full gap-5 content-center">
                {anime.anime.info.charactersVoiceActors.map(
                  (character, idx) => {
                    return (
                      <CharacterCard
                        key={idx}
                        character={character}
                        className="self-center justify-self-center"
                      />
                    );
                  },
                )}
              </div>
            </TabsContent>
          )}
        </Tabs>

        {!!anime.recommendedAnimes.length && (
          <AnimeCarousel
            anime={anime.recommendedAnimes as IAnime[]}
            title={t.recommended}
            className="pt-20"
          />
        )}
        </div>
      </div>
    </div>
  );
  //eslint-disable-next-line
};

export default Page;
