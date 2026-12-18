"use client";
// ani-fire home blocks: the ranked strip (vertical title + rank beside each poster), the 16:9 episode tiles, and the
// short lists side by side. Rows that scroll sideways have contain:paint (else Chrome adds them to the page width).
import Link from "next/link";
import React from "react";

import { useSite } from "@/components/site-context";
import { ROUTES } from "@/constants/routes";
import { MediaList } from "@/types/miruro-api";

const titleOf = (anime: MediaList, untitled: string) => anime.title?.english || anime.title?.romaji || anime.title?.native || untitled;
const posterOf = (anime: MediaList) => anime.coverImage?.extraLarge || anime.coverImage?.large || "";
const rank = (i: number) => String(i + 1).padStart(2, "0");

export const Wrap = ({ id, title, children }: { id: string; title: string; children: React.ReactNode }) => (
  <section aria-labelledby={id} className="mx-auto w-full max-w-[1400px] px-4 sm:px-8">
    <h2 id={id} className="mb-5 border-l-4 border-[var(--brand)] pl-3 text-2xl font-black tracking-tight rtl:border-l-0 rtl:border-r-4 rtl:pl-0 rtl:pr-3">{title}</h2>
    {children}
  </section>
);

export const RankStrip = ({ list, loading }: { list: MediaList[]; loading: boolean }) => {
  const { t } = useSite();
  return (
    <ol className="flex items-end gap-4 overflow-x-auto pb-3 [contain:paint] [scrollbar-width:thin]">
      {loading || !list.length
        ? Array.from({ length: 8 }).map((_, i) => <li key={i} className="h-60 w-44 shrink-0 animate-pulse rounded-[var(--kit-radius)] bg-secondary" />)
        : list.slice(0, 10).map((anime, i) => (
            <li key={anime.id} className="shrink-0">
              <Link href={`${ROUTES.ANIME_DETAILS}/${anime.id}`} className="group flex items-end gap-2">
                <span className="hidden flex-col items-center gap-2 md:flex">
                  <span className="max-h-44 truncate text-sm font-medium text-[var(--kit-muted)] [writing-mode:vertical-rl] rotate-180 group-hover:text-[var(--kit-text)]">
                    {titleOf(anime, t.untitled)}
                  </span>
                  <span className="text-xl font-black text-[var(--brand)]">{rank(i)}</span>
                </span>
                <span className="relative block w-40 overflow-hidden rounded-[var(--kit-radius)] sm:w-44">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={posterOf(anime)} alt="" loading="lazy" width={176} height={240} className="aspect-[3/4] w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
                  <span className="absolute left-0 top-0 grid h-8 w-8 place-items-center bg-[var(--brand)] text-sm font-black text-[var(--brand-ink)] md:hidden">{rank(i)}</span>
                  <span className="sr-only">{titleOf(anime, t.untitled)}</span>
                </span>
              </Link>
            </li>
          ))}
    </ol>
  );
};

export const EpisodeTiles = ({ list, loading }: { list: MediaList[]; loading: boolean }) => {
  const { t } = useSite();
  return (
    <ul className="grid grid-cols-1 gap-x-5 gap-y-7 min-[480px]:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {loading || !list.length
        ? Array.from({ length: 8 }).map((_, i) => <li key={i} className="aspect-video animate-pulse rounded-[var(--kit-radius)] bg-secondary" />)
        : list.slice(0, 12).map((anime) => {
            const episode = anime.nextAiringEpisode ? anime.nextAiringEpisode.episode - 1 : anime.episodes;
            return (
              <li key={anime.id}>
                <Link href={`${ROUTES.WATCH}?anime=${anime.id}&ep=${episode || 1}`} className="group block">
                  <span className="relative block aspect-video overflow-hidden rounded-[var(--kit-radius)] bg-muted">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={anime.bannerImage || posterOf(anime)} alt="" loading="lazy" width={480} height={270}
                      className="h-full w-full object-cover object-[center_25%] transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
                    {!!episode && (
                      <span className="absolute bottom-2 left-2 rounded-sm bg-black/75 px-2 py-0.5 text-xs font-bold text-white">{t.episode} {episode}</span>
                    )}
                  </span>
                  <span className="mt-2 line-clamp-1 block font-semibold group-hover:text-[var(--brand)]">{titleOf(anime, t.untitled)}</span>
                  <span className="block text-xs text-[var(--kit-muted)]">{[anime.format?.replace(/_/g, " "), anime.seasonYear].filter(Boolean).join("  /  ")}</span>
                </Link>
              </li>
            );
          })}
    </ul>
  );
};

export const ShortLists = ({ lists }: { lists: { id: string; title: string; list: MediaList[]; loading: boolean }[] }) => {
  const { t } = useSite();
  return (
    <div className="mx-auto grid w-full max-w-[1400px] grid-cols-1 gap-8 px-4 sm:px-8 md:grid-cols-2 xl:grid-cols-3">
      {lists.map(({ id, title, list, loading }) => (
        <section key={id} aria-labelledby={id}>
          <h2 id={id} className="mb-3 border-b-2 border-[var(--brand)] pb-2 text-lg font-black">{title}</h2>
          <ul className="divide-y divide-border">
            {loading || !list.length
              ? Array.from({ length: 5 }).map((_, i) => <li key={i} className="my-2 h-16 animate-pulse rounded bg-secondary" />)
              : list.slice(0, 5).map((anime) => (
                  <li key={anime.id}>
                    <Link href={`${ROUTES.ANIME_DETAILS}/${anime.id}`} className="group flex items-center gap-3 py-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={posterOf(anime)} alt="" loading="lazy" width={48} height={64} className="h-16 w-12 shrink-0 rounded-[calc(var(--kit-radius)*0.5)] object-cover" />
                      <span className="min-w-0">
                        <span className="line-clamp-2 text-sm font-semibold leading-snug group-hover:text-[var(--brand)]">{titleOf(anime, t.untitled)}</span>
                        <span className="text-xs text-[var(--kit-muted)]">{[anime.format?.replace(/_/g, " "), anime.seasonYear, anime.averageScore ? `${anime.averageScore}%` : null].filter(Boolean).join("  /  ")}</span>
                      </span>
                    </Link>
                  </li>
                ))}
          </ul>
        </section>
      ))}
    </div>
  );
};
