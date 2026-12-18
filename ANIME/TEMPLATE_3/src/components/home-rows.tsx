"use client";
// AniMovie home blocks: sideways rows with arrow buttons, and a genre shelf (pill chips filter the titles).
// The scrolling rows have contain:paint: without it, Chrome counts their hidden cards in the width of the page.
import React, { useMemo, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

import AnimeCard from "@/components/anime-card";
import { useSite } from "@/components/site-context";
import { ROUTES } from "@/constants/routes";
import { MediaList } from "@/types/miruro-api";
import { cn } from "@/lib/utils";

const titleOf = (anime: MediaList, untitled: string) => anime.title?.english || anime.title?.romaji || anime.title?.native || untitled;

const Card = ({ anime, episodes }: { anime: MediaList; episodes?: boolean }) => {
  const { t } = useSite();
  return (
    <AnimeCard
      title={titleOf(anime, t.untitled)}
      poster={anime.coverImage?.extraLarge || anime.coverImage?.large || ""}
      format={anime.format?.replace(/_/g, " ")}
      year={anime.seasonYear}
      score={anime.averageScore}
      episodeCard={episodes}
      episodes={anime.nextAiringEpisode ? anime.nextAiringEpisode.episode - 1 : anime.episodes}
      href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
    />
  );
};

const Skeletons = ({ count, className }: { count: number; className?: string }) => (
  <>{Array.from({ length: count }).map((_, i) => <li key={i} className={cn("kit-card aspect-[2/3.9] animate-pulse bg-secondary", className)} />)}</>
);

export const MediaRow = ({ id, title, list, loading, episodes }: { id: string; title: string; list: MediaList[]; loading: boolean; episodes?: boolean }) => {
  const { t } = useSite();
  const track = useRef<HTMLUListElement>(null);
  const move = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: direction * rtl * el.clientWidth * 0.9, behavior: "smooth" });
  };
  const item = "w-[44%] shrink-0 snap-start sm:w-[30%] md:w-[23%] lg:w-[18.5%] xl:w-[15.6%]";

  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 id={id} className="text-2xl font-bold tracking-tight">{title}</h2>
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-1)} aria-label={t.previousShort}
            className="grid h-9 w-9 place-items-center rounded-full border border-border hover:bg-secondary">
            <ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden />
          </button>
          <button type="button" onClick={() => move(1)} aria-label={t.nextShort}
            className="grid h-9 w-9 place-items-center rounded-full border border-border hover:bg-secondary">
            <ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
          </button>
        </div>
      </div>
      <ul ref={track} className="flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-3 [contain:paint] [scrollbar-width:thin]">
        {loading || !list.length ? <Skeletons count={6} className={item} /> : list.map((anime) => (
          <li key={anime.id} className={item}><Card anime={anime} episodes={episodes} /></li>
        ))}
      </ul>
    </section>
  );
};

/** The genre shelf: the most frequent genres of the titles as pill chips, and the titles of the chosen genre. */
export const GenreShelf = ({ id, title, list, loading }: { id: string; title: string; list: MediaList[]; loading: boolean }) => {
  const { t } = useSite();
  const [genre, setGenre] = useState<string | null>(null);
  const genres = useMemo(() => {
    const count = new Map<string, number>();
    list.forEach((a) => a.genres?.forEach((g) => count.set(g, (count.get(g) || 0) + 1)));
    return [...count.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([g]) => g);
  }, [list]);
  const shown = (genre ? list.filter((a) => a.genres?.includes(genre)) : list).slice(0, 12);
  const chip = (active: boolean) =>
    cn("shrink-0 rounded-full border px-4 py-1.5 text-sm font-medium transition-colors",
      active ? "border-[var(--brand)] bg-[var(--brand)] text-[var(--brand-ink)]" : "border-border hover:border-[var(--brand)]");

  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-6xl px-4 sm:px-6">
      <h2 id={id} className="mb-4 text-2xl font-bold tracking-tight">{title}</h2>
      <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [contain:paint]" role="group" aria-label={t.genres}>
        <button type="button" aria-pressed={genre === null} onClick={() => setGenre(null)} className={chip(genre === null)}>{t.typeAll}</button>
        {genres.map((g) => (
          <button key={g} type="button" aria-pressed={genre === g} onClick={() => setGenre(g)} className={chip(genre === g)}>{g}</button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {loading || !list.length ? <Skeletons count={12} /> : shown.map((anime) => <li key={anime.id}><Card anime={anime} /></li>)}
      </ul>
    </section>
  );
};
