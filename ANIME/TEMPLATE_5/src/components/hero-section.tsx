"use client";
// anirohi "type first" hero: the spotlight titles as a large text list. Pointing at a title, or moving the keyboard
// focus to it, shows its poster, details and actions beside the list. No autoplay: the motion only answers the user.
import { useSite } from "@/components/site-context";

import React, { useState } from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";

import { ROUTES } from "@/constants/routes";
import { MediaList } from "@/types/miruro-api";
import { cn } from "@/lib/utils";

type IHeroSectionProps = { spotlightAnime: MediaList[]; isDataLoading: boolean };

const titleOf = (anime: MediaList, untitled: string) => anime.title?.english || anime.title?.romaji || anime.title?.native || untitled;

const HeroSection = ({ spotlightAnime, isDataLoading }: IHeroSectionProps) => {
  const { t } = useSite();
  const slides = (spotlightAnime || []).slice(0, 6);
  const [active, setActive] = useState(0);

  if (isDataLoading || !slides.length) {
    return (
      <div className="kit-hero mx-auto grid max-w-7xl gap-3 px-4 pb-10 pt-28 sm:px-6 md:pt-24">
        {Array.from({ length: 5 }).map((_, i) => <div key={i} className="h-12 w-2/3 animate-pulse rounded bg-secondary" />)}
      </div>
    );
  }
  const anime = slides[Math.min(active, slides.length - 1)];
  const poster = anime.coverImage?.extraLarge || anime.coverImage?.large || "";
  const details = [anime.format?.replace(/_/g, " "), anime.seasonYear, anime.episodes ? `${anime.episodes} ${t.episodes}` : null,
    anime.averageScore ? `${anime.averageScore}%` : null].filter(Boolean).join(", ");

  return (
    <section className="kit-hero mx-auto grid w-full max-w-7xl grid-cols-1 items-center gap-8 px-4 pb-12 pt-28 sm:px-6 md:pt-24 lg:grid-cols-[minmax(0,1fr)_320px] lg:gap-16"
      aria-label={t.trendingAnime}>
      <ol className="order-2 flex flex-col lg:order-1">
        {slides.map((item, i) => (
          <li key={item.id} className="border-b border-border last:border-b-0">
            <Link
              href={`${ROUTES.ANIME_DETAILS}/${item.id}`}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              aria-current={i === active ? "true" : undefined}
              className={cn(
                "flex items-baseline gap-4 py-3 font-[family-name:var(--font-heading)] text-2xl leading-tight transition-colors sm:text-4xl lg:py-4 lg:text-5xl",
                i === active ? "text-[var(--kit-text)]" : "text-[var(--kit-muted)]/60 hover:text-[var(--kit-muted)]",
              )}
            >
              <span className="line-clamp-1">{titleOf(item, t.untitled)}</span>
            </Link>
          </li>
        ))}
      </ol>

      <div className="order-1 flex gap-5 lg:order-2 lg:flex-col" aria-live="polite">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img key={poster} src={poster} alt="" width={320} height={427}
          className="aspect-[3/4] w-32 shrink-0 rounded-[var(--kit-radius)] object-cover sm:w-40 lg:w-full" />
        <div className="flex min-w-0 flex-col justify-end gap-3">
          <p className="text-sm text-[var(--kit-muted)]">{details}</p>
          {!!anime.genres?.length && <p className="text-sm">{anime.genres.slice(0, 3).join(", ")}</p>}
          <Link href={`${ROUTES.WATCH}?anime=${anime.id}&ep=1`}
            className="inline-flex h-11 w-fit items-center gap-2 rounded-[var(--kit-radius)] bg-[var(--brand)] px-5 font-semibold text-[var(--brand-ink)] hover:brightness-110">
            <PlayCircle className="h-5 w-5" aria-hidden />{t.watch}
            <span className="sr-only">: {titleOf(anime, t.untitled)}</span>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
