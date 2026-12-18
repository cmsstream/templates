"use client";
// Anistream home blocks: tabs over a card grid, the ranking with large numbers, the small detail cards.
import * as TabsPrimitive from "@radix-ui/react-tabs";
import Link from "next/link";
import React from "react";

import AnimeCard from "@/components/anime-card";
import { useSite } from "@/components/site-context";
import { ROUTES } from "@/constants/routes";
import { MediaList } from "@/types/miruro-api";

export const titleOf = (anime: MediaList, untitled: string) =>
  anime.title?.english || anime.title?.romaji || anime.title?.native || untitled;
const posterOf = (anime: MediaList) => anime.coverImage?.extraLarge || anime.coverImage?.large || "";
const format = (anime: MediaList) => anime.format?.replace(/_/g, " ") ?? null;

export const BlockTitle = ({ id, children, more }: { id: string; children: React.ReactNode; more?: string }) => {
  const { t } = useSite();
  return (
    <div className="mb-2 flex items-center justify-between gap-3">
      <h2 id={id} className="text-xl font-semibold">{children}</h2>
      {more && (
        <Link href={more} className="rounded-[var(--kit-radius)] bg-[var(--brand)] px-3 py-1.5 text-sm text-[var(--brand-ink)] hover:brightness-110">
          {t.showMore}
        </Link>
      )}
    </div>
  );
};

const CardGrid = ({ list, loading }: { list: MediaList[]; loading: boolean }) => {
  const { t } = useSite();
  return (
    <div className="grid grid-cols-2 gap-4 min-[540px]:grid-cols-3 md:grid-cols-4 2xl:grid-cols-6">
      {loading || !list.length
        ? Array.from({ length: 12 }).map((_, i) => <div key={i} className="kit-card aspect-[3/4.6] animate-pulse bg-secondary" />)
        : list.slice(0, 12).map((anime) => (
            <AnimeCard
              key={anime.id}
              title={titleOf(anime, t.untitled)}
              poster={posterOf(anime)}
              format={format(anime)}
              score={anime.averageScore}
              episodeCard
              episodes={anime.nextAiringEpisode ? anime.nextAiringEpisode.episode - 1 : anime.episodes}
              href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
            />
          ))}
    </div>
  );
};

/** Underlined tabs over a card grid (Anistream "Recently updated"). */
export const TabbedGrid = ({ id, tabs }: { id: string; tabs: { key: string; label: string; list: MediaList[]; loading: boolean; more: string }[] }) => {
  const { t } = useSite();
  const [value, setValue] = React.useState(tabs[0].key);
  const active = tabs.find((tab) => tab.key === value) ?? tabs[0];
  return (
    <section aria-labelledby={id}>
      {/* The tabs are the title (Anistream); the heading stays for screen readers. */}
      <h2 id={id} className="sr-only">{active.label}</h2>
      <TabsPrimitive.Root value={value} onValueChange={setValue}>
        <div className="mb-3 flex flex-wrap-reverse items-center justify-between gap-2">
          <TabsPrimitive.List className="flex min-w-0 max-w-full gap-1 overflow-x-auto" aria-labelledby={id}>
            {tabs.map((tab) => (
              <TabsPrimitive.Trigger
                key={tab.key}
                value={tab.key}
                className="shrink-0 whitespace-nowrap border-b-2 border-transparent px-2 py-2 text-base font-semibold text-[var(--kit-muted)] hover:text-[var(--kit-text)] data-[state=active]:border-[var(--brand)] data-[state=active]:text-[var(--kit-text)] sm:text-xl"
              >
                {tab.label}
              </TabsPrimitive.Trigger>
            ))}
          </TabsPrimitive.List>
          <Link href={active.more} className="ml-auto shrink-0 rounded-[var(--kit-radius)] bg-[var(--brand)] px-3 py-1.5 text-sm text-[var(--brand-ink)] hover:brightness-110">
            {t.showMore}
          </Link>
        </div>
        {tabs.map((tab) => (
          <TabsPrimitive.Content key={tab.key} value={tab.key}>
            <CardGrid list={tab.list} loading={tab.loading} />
          </TabsPrimitive.Content>
        ))}
      </TabsPrimitive.Root>
    </section>
  );
};

/** The ranking with large numbers (Anistream "Popular anime"). */
export const Ranking = ({ id, title, list, loading, more }: { id: string; title: string; list: MediaList[]; loading: boolean; more: string }) => {
  const { t } = useSite();
  return (
    <section aria-labelledby={id}>
      <BlockTitle id={id} more={more}>{title}</BlockTitle>
      <ol className="mt-3 flex flex-col gap-3">
        {loading || !list.length
          ? Array.from({ length: 9 }).map((_, i) => <li key={i} className="kit-card h-[81px] animate-pulse bg-secondary" />)
          : list.slice(0, 10).map((anime, index) => (
              <li key={anime.id}>
                <Link href={`${ROUTES.ANIME_DETAILS}/${anime.id}`} className="kit-card grid grid-cols-[3.5rem_50px_1fr] items-center gap-3 p-2 hover:bg-secondary">
                  <span className="text-center text-5xl font-semibold leading-none text-[var(--kit-muted)]" aria-hidden="true">{index + 1}</span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={posterOf(anime)} alt="" loading="lazy" width={50} height={65} className="h-[65px] w-[50px] rounded-[calc(var(--kit-radius)*0.5)] object-cover" />
                  <span className="min-w-0">
                    <span className="sr-only">{index + 1}. </span>
                    <span className="mb-1 line-clamp-2 leading-snug">{titleOf(anime, t.untitled)}</span>
                    <span className="flex items-center gap-1 whitespace-nowrap text-xs">
                      {!!anime.episodes && <span className="rounded bg-[var(--brand)] px-1.5 leading-[21px] text-[var(--brand-ink)]">{t.epShort} {anime.episodes}</span>}
                      {!!anime.averageScore && <span className="rounded bg-secondary px-1.5 leading-[21px]"><span aria-hidden="true">★ </span>{anime.averageScore}%</span>}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
      </ol>
    </section>
  );
};

/** A list of small detail cards (Anistream "Top upcoming"). */
export const DetailList = ({ id, title, list, loading, more }: { id: string; title: string; list: MediaList[]; loading: boolean; more?: string }) => {
  const { t } = useSite();
  return (
    <section aria-labelledby={id}>
      <BlockTitle id={id} more={more}>{title}</BlockTitle>
      <ul className="grid grid-cols-1 gap-3">
        {loading || !list.length
          ? Array.from({ length: 5 }).map((_, i) => <li key={i} className="kit-card h-[81px] animate-pulse bg-secondary" />)
          : list.slice(0, 5).map((anime) => (
              <li key={anime.id}>
                <DetailCard anime={anime} untitled={t.untitled} />
              </li>
            ))}
      </ul>
    </section>
  );
};

export const DetailCard = ({ anime, untitled }: { anime: MediaList; untitled: string }) => {
  const { t } = useSite();
  return (
    <Link href={`${ROUTES.ANIME_DETAILS}/${anime.id}`} className="kit-card grid grid-cols-[50px_1fr] items-center gap-3 p-2 hover:bg-secondary">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={posterOf(anime)} alt="" loading="lazy" width={50} height={65} className="h-[65px] w-[50px] rounded-[calc(var(--kit-radius)*0.5)] object-cover" />
      <span className="min-w-0">
        <span className="mb-1 line-clamp-2 text-sm leading-snug">{titleOf(anime, untitled)}</span>
        <span className="flex items-center justify-between gap-2 text-xs">
          <span className="flex items-center gap-1 whitespace-nowrap">
            {!!anime.episodes && <span className="rounded bg-[var(--brand)] px-1.5 leading-[21px] text-[var(--brand-ink)]">{t.epShort} {anime.episodes}</span>}
            {anime.seasonYear && <span className="rounded bg-secondary px-1.5 leading-[21px]">{anime.seasonYear}</span>}
          </span>
          <span className="text-[var(--kit-muted)]">{format(anime)}</span>
        </span>
      </span>
    </Link>
  );
};
