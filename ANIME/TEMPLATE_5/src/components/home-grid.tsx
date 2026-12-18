"use client";
// anirohi home block: a quiet label with a "show more" link, then a dense poster grid.
import Link from "next/link";
import React from "react";

import AnimeCard from "@/components/anime-card";
import { useSite } from "@/components/site-context";
import { ROUTES } from "@/constants/routes";
import { MediaList } from "@/types/miruro-api";

export const QuietGrid = ({ id, title, list, loading, more, episodes }: {
  id: string; title: string; list: MediaList[]; loading: boolean; more?: string; episodes?: boolean;
}) => {
  const { t } = useSite();
  return (
    <section aria-labelledby={id} className="mx-auto w-full max-w-7xl px-4 sm:px-6">
      <div className="mb-5 flex items-baseline justify-between gap-4">
        <h2 id={id} className="text-sm font-medium text-[var(--kit-muted)]">{title}</h2>
        {more && <Link href={more} className="text-sm text-[var(--kit-muted)] underline-offset-4 hover:text-[var(--kit-text)] hover:underline">{t.showMore}</Link>}
      </div>
      <ul className="grid grid-cols-3 gap-x-4 gap-y-6 md:grid-cols-4 lg:grid-cols-6">
        {loading || !list.length
          ? Array.from({ length: 12 }).map((_, i) => <li key={i} className="aspect-[3/4] animate-pulse rounded-[var(--kit-radius)] bg-secondary" />)
          : list.slice(0, 12).map((anime) => (
              <li key={anime.id}>
                <AnimeCard
                  title={anime.title?.english || anime.title?.romaji || anime.title?.native || t.untitled}
                  poster={anime.coverImage?.extraLarge || anime.coverImage?.large || ""}
                  format={anime.format?.replace(/_/g, " ")}
                  year={anime.seasonYear}
                  episodeCard={episodes}
                  episodes={anime.nextAiringEpisode ? anime.nextAiringEpisode.episode - 1 : anime.episodes}
                  href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
                />
              </li>
            ))}
      </ul>
    </section>
  );
};
