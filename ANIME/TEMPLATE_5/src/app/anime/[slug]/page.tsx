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
    <div className="mx-auto w-full max-w-7xl px-4 pb-16 pt-28 sm:px-6 md:pt-24">
      {/* anirohi: no banner. The text on the left, the poster on the right. */}
      <section className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_260px] lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16" aria-labelledby="anime-title">
        <div className="order-2 min-w-0 space-y-6 md:order-1">
          <div className="space-y-2">
            <h1 id="anime-title" className="font-[family-name:var(--font-heading)] text-4xl leading-tight md:text-6xl">{info.name}</h1>
            {more.japanese && <p className="text-[var(--kit-muted)]">{more.japanese}</p>}
            <p className="text-sm text-[var(--kit-muted)]">
              {[info.stats.type, more.premiered, info.stats.duration, more.malscore && `${more.malscore}%`].filter(Boolean).join(", ")}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <WatchButton />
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
          <div className="max-w-[68ch] leading-relaxed text-[var(--kit-text)]/85">{parse(info.description || "")}</div>
          <dl className="max-w-[68ch] divide-y divide-border border-y border-border text-sm">
            {[[t.aired, more.aired], [t.status, more.status], [t.studios, more.studios], [t.rating, info.stats.rating],
              [t.genres, more.genres.join(", ")]].filter(([, v]) => v).map(([k, v]) => (
              <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 py-2.5">
                <dt className="text-[var(--kit-muted)]">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div className="order-1 md:order-2">
          <AnimeCard title={info.name} poster={info.poster} href={`${ROUTES.ANIME_DETAILS}/${info.id}`} displayDetails={false}
            className="w-40 md:w-full" />
          <div className="mt-3"><WatchTrailer videoHref={info.promotionalVideos[0]?.source} /></div>
        </div>
      </section>
      <div className="mt-14 space-y-10">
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
  );
  //eslint-disable-next-line
};

export default Page;
