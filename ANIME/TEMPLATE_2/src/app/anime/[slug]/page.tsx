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

  if (isLoading || !anime) return <Loading />;

  const info = anime.anime.info;
  const more = anime.anime.moreInfo;
  const favoriteId = String(info.id);
  const rows: [string, React.ReactNode][] = [
    [t.kind, info.stats.type],
    [t.season, more.premiered],
    [t.aired, more.aired],
    [t.status, more.status],
    [t.rating, info.stats.rating],
    [t.score, more.malscore],
    [t.studios, more.studios],
    [t.genres, (
      <span className="flex flex-wrap gap-1.5">
        {more.genres.map((g) => (
          <a key={g} href={`${ROUTES.SEARCH}?genres=${g.toLowerCase().replace(/\s+/g, "-")}`}
            className="rounded-full border border-border px-2 text-[13px] hover:text-[var(--brand)]">{g}</a>
        ))}
      </span>
    )],
  ];

  return (
    <div className="w-full">
      {/* Anistream: a short banner that fades into the page, then the information block. */}
      <div className="relative h-[200px] w-full md:h-[280px]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={info.bannerImage || info.poster} alt="" className="h-full w-full object-cover" />
        <WatchTrailer videoHref={info.promotionalVideos[0]?.source} />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-transparent" />
      </div>
      <Container className="relative z-10 -mt-24 space-y-10 pb-20 md:-mt-32">
        <section className="flex flex-col gap-5 sm:flex-row xl:gap-8" aria-labelledby="anime-title">
          <AnimeCard
            title={info.name}
            poster={info.poster}
            href={`${ROUTES.ANIME_DETAILS}/${info.id}`}
            displayDetails={false}
            className="!w-[142px] shrink-0 sm:!w-[180px] xl:!w-[220px]"
          />
          <div className="flex min-w-0 flex-col gap-4 sm:pt-20 md:pt-28">
            <div>
              <h1 id="anime-title" className="text-2xl font-bold md:text-4xl">{info.name}</h1>
              {more.japanese && <p className="text-sm italic text-[var(--kit-muted)]">{more.japanese}</p>}
            </div>
            <div className="flex flex-wrap items-center gap-1.5 text-xs">
              {info.stats.quality && <span className="rounded-md bg-secondary px-2 leading-[22px]">{info.stats.quality}</span>}
              {!!info.stats.episodes?.sub && (
                <span className="rounded-md bg-[var(--brand)] px-2 leading-[22px] text-[var(--brand-ink)]">{t.langSub} {info.stats.episodes.sub}</span>
              )}
              {!!info.stats.episodes?.dub && (
                <span className="rounded-md bg-secondary px-2 leading-[22px]">{t.langDub} {info.stats.episodes.dub}</span>
              )}
              {info.stats.duration && <span className="rounded-md bg-secondary px-2 leading-[22px]">{info.stats.duration}</span>}
            </div>
            <div className="flex flex-wrap items-center gap-3">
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
                onClick={() => toggleFavorite({ id: favoriteId, title: info.name, poster: info.poster })}
                aria-pressed={isFavorite(favoriteId)}
                aria-label={isFavorite(favoriteId) ? t.removeFavorite : t.addFavorite}
                title={isFavorite(favoriteId) ? t.removeFavorite : t.addFavorite}
                className="inline-grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand)]"
              >
                <Heart className="h-5 w-5" fill={isFavorite(favoriteId) ? "var(--brand)" : "none"}
                  stroke={isFavorite(favoriteId) ? "var(--brand)" : "currentColor"} aria-hidden />
              </button>
              <ShareMenu t={t} title={info.name} compact
                className="inline-grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand)]" />
            </div>
            <Description html={info.description || ""} more={t.showMore} less={t.hide} />
            <dl className="grid grid-cols-1 gap-x-8 gap-y-2 text-sm md:grid-cols-2">
              {rows.filter(([, v]) => v).map(([k, v]) => (
                <div key={k} className="flex gap-1">
                  <dt className="shrink-0 text-[var(--kit-muted)]">{k}:</dt>
                  <dd className="min-w-0">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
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
      </Container>
    </div>
  );
  //eslint-disable-next-line
};

/** The description: two lines, then the whole text on request (Anistream [More] / [Close]). */
const Description = ({ html, more, less }: { html: string; more: string; less: string }) => {
  const [open, setOpen] = useState(false);
  if (!html) return null;
  return (
    <div>
      <div className={`text-sm leading-relaxed ${open ? "" : "line-clamp-2"}`}>{parse(html)}</div>
      <button type="button" aria-expanded={open} onClick={() => setOpen((v) => !v)}
        className="mt-1 text-sm text-[var(--kit-muted)] underline-offset-2 hover:underline">{open ? less : more}</button>
    </div>
  );
};

export default Page;
