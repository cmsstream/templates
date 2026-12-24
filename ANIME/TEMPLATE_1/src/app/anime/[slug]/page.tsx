"use client";

import { useSite } from "@/components/site-context";
import React, { useState, useEffect } from "react";
import Image from "next/image";

import parse from "html-react-parser";
import Container from "@/components/container";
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

  return isLoading || !anime ? (
    <Loading />
  ) : (
    <div className="w-full z-50">
      <div className="h-[30vh] md:h-[40vh] w-full relative ">
        <Image
          src={
            anime.anime.info.bannerImage || anime.anime.info.poster
          }
          alt={anime.anime.info.name}
          height={100}
          width={100}
          className="h-full w-full object-cover"
          unoptimized
        />

        <WatchTrailer
          videoHref={anime.anime.info.promotionalVideos[0]?.source}
        />
        <div className="absolute h-full w-full inset-0 m-auto bg-gradient-to-r from-background to-transparent"></div>
      </div>
      <Container className="z-50 md:space-y-10 pb-20">
        <div className="flex md:mt-[-9.375rem] mt-[-6.25rem] md:flex-row flex-col md:items-end md:gap-20 gap-10 ">
          <AnimeCard
            title={anime.anime.info.name}
            poster={anime.anime.info.poster}
            href={`${ROUTES.ANIME_DETAILS}/${anime.anime.info.id}`}
            displayDetails={false}
            variant="lg"
            className="shrink-0"
          />
          <div className="flex flex-col md:gap-5 gap-2 pb-16">
            <h1 className="md:text-5xl text-2xl md:font-black font-extrabold z-[9]">
              {anime.anime.info.name}
            </h1>
            <div className="flex flex-wrap items-center gap-5">
              <WatchButton />
              {auth && (
                <Select
                  placeholder={t.addToList}
                  value={selected || normalizeStatus(bookmarks?.[0]?.status)}
                  options={SelectOptions}
                  onChange={handleSelect}
                  placeholderIcon={Heart}
                />
              )}
              <button
                type="button"
                onClick={() => toggleFavorite({ id: String(anime.anime.info.id), title: anime.anime.info.name, poster: anime.anime.info.poster })}
                aria-pressed={isFavorite(String(anime.anime.info.id))}
                aria-label={isFavorite(String(anime.anime.info.id)) ? t.removeFavorite : t.addFavorite}
                title={isFavorite(String(anime.anime.info.id)) ? t.removeFavorite : t.addFavorite}
                className="inline-grid place-items-center h-11 w-11 shrink-0 rounded-full border border-border hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand)]"
              >
                <Heart className="h-5 w-5" fill={isFavorite(String(anime.anime.info.id)) ? "var(--brand)" : "none"}
                  stroke={isFavorite(String(anime.anime.info.id)) ? "var(--brand)" : "currentColor"} aria-hidden />
              </button>
              <ShareMenu t={t} title={anime.anime.info.name} compact
                className="inline-grid place-items-center h-11 w-11 shrink-0 rounded-full border border-border hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand)]" />
            </div>
          </div>
        </div>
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

          <TabsContent
            value="overview"
            className="w-full grid md:grid-cols-5 grid-cols-1 gap-x-20 gap-y-5 mt-10"
          >
            <div className="col-span-1 flex flex-col gap-5 w-full">
              <h3 className="text-xl font-semibold">{t.details}</h3>
              <div className="grid grid-cols-2 w-full md:text-base text-xs gap-y-2 gap-x-20 md:gap-x-0">
                <h3>{t.aired}</h3>
                <span>{anime.anime.moreInfo.aired}</span>

                <h3>{t.rating}</h3>
                <span>{anime.anime.info.stats.rating}</span>

                <h3>{t.genres}</h3>
                <span>{anime.anime.moreInfo.genres.join(", ")}</span>

                <h3>{t.kind}</h3>
                <span>{anime.anime.info.stats.type}</span>

                <h3>{t.status}</h3>
                <span>{anime.anime.moreInfo.status}</span>

                <h3>{t.season}</h3>
                <span className="capitalize">{}</span>

                <h3>{t.studios}</h3>
                <span>{anime.anime.moreInfo.studios}</span>
              </div>
            </div>
            <div className="col-span-4 flex flex-col gap-5">
              <h3 className="text-xl font-semibold">{t.description}</h3>
              <div className="md:text-base text-xs leading-6 text-muted-foreground">
                {parse(anime.anime.info.description || "")}
              </div>
              <AnimeReviews animeId={String(anime.anime.info.id)} />
            </div>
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
      </Container>
    </div>
  );
  //eslint-disable-next-line
};

export default Page;
