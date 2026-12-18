"use client";
// AniMovie hero, a "stage": one featured title with its big poster card over its own banner (blurred, under a strong
// layer of the page color, so the page text colors stay readable in light and dark styles). A row of small posters
// under it chooses the title. It moves on slowly, and stops on hover, on focus and for "reduced motion".
import { useSite } from "@/components/site-context";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Info, PlayCircle } from "lucide-react";

import { ROUTES } from "@/constants/routes";
import { MediaList } from "@/types/miruro-api";
import { cn } from "@/lib/utils";

type IHeroSectionProps = { spotlightAnime: MediaList[]; isDataLoading: boolean };

const AUTOPLAY_MS = 8000;
const titleOf = (anime: MediaList, untitled: string) => anime.title?.english || anime.title?.romaji || anime.title?.native || untitled;

const HeroSection = ({ spotlightAnime, isDataLoading }: IHeroSectionProps) => {
  const { t } = useSite();
  const slides = (spotlightAnime || []).slice(0, 8);
  const [index, setIndex] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      if (!paused.current && !document.hidden) setIndex((i) => (i + 1) % slides.length);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  if (isDataLoading || !slides.length) return <LoadingSkeleton />;
  const anime = slides[Math.min(index, slides.length - 1)];
  const title = titleOf(anime, t.untitled);
  const poster = anime.coverImage?.extraLarge || anime.coverImage?.large || "";
  const backdrop = anime.bannerImage || poster;

  return (
    <section
      className="kit-hero relative isolate overflow-hidden pb-6 pt-24 md:pt-28"
      aria-roledescription="carousel"
      aria-label={title}
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={backdrop} src={backdrop} alt="" className="absolute inset-0 -z-20 h-full w-full scale-110 object-cover blur-md" />
      <div className="absolute inset-0 -z-10 bg-background/80" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-32 bg-gradient-to-t from-background to-transparent" />

      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6">
        <div className="flex items-end gap-5 md:items-center md:gap-10" aria-live="polite">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={poster}
            alt=""
            width={240}
            height={360}
            className="kit-card aspect-[2/3] w-28 shrink-0 object-cover shadow-2xl sm:w-40 md:w-56 lg:w-60"
          />
          <div className="min-w-0 space-y-3 md:space-y-5">
            <h1 className="line-clamp-3 text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-6xl">{title}</h1>
            <p className="flex flex-wrap gap-2 text-xs sm:text-sm">
              {anime.format && <span className="rounded-full border border-border px-3 py-1">{anime.format.replace(/_/g, " ")}</span>}
              {anime.seasonYear && <span className="rounded-full border border-border px-3 py-1">{anime.seasonYear}</span>}
              {!!anime.episodes && <span className="rounded-full border border-border px-3 py-1">{anime.episodes} {t.episodes}</span>}
              {!!anime.averageScore && (
                <span className="rounded-full border border-border px-3 py-1"><span aria-hidden="true">★ </span>{anime.averageScore}%<span className="sr-only"> {t.scoreWord}</span></span>
              )}
            </p>
            {!!anime.genres?.length && (
              <p className="hidden max-w-xl text-[var(--kit-muted)] sm:block">{anime.genres.slice(0, 4).join(", ")}</p>
            )}
            <div className="hidden flex-wrap gap-3 md:flex">
              <Actions id={anime.id} />
            </div>
          </div>
        </div>
        <div className="flex flex-wrap gap-3 md:hidden">
          <Actions id={anime.id} />
        </div>

        {slides.length > 1 && (
          <ul className="flex gap-3 overflow-x-auto px-1 pb-2 pt-1 [contain:paint]" aria-label={t.trendingAnime}>
            {slides.map((item, i) => (
              <li key={item.id} className="shrink-0">
                <button
                  type="button"
                  onClick={() => setIndex(i)}
                  aria-current={i === index}
                  aria-label={titleOf(item, t.untitled)}
                  className={cn(
                    "block w-14 overflow-hidden rounded-[calc(var(--kit-radius)*0.75)] outline-offset-2 transition-opacity sm:w-16",
                    i === index ? "outline outline-2 outline-[var(--brand)]" : "opacity-60 hover:opacity-100",
                  )}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={item.coverImage?.large || item.coverImage?.extraLarge || ""} alt="" loading="lazy" width={64} height={96}
                    className="aspect-[2/3] w-full object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};

const Actions = ({ id }: { id: number }) => {
  const { t } = useSite();
  return (
    <>
      <Link href={`${ROUTES.WATCH}?anime=${id}&ep=1`}
        className="inline-flex h-12 items-center gap-2 rounded-[var(--kit-radius)] bg-[var(--brand)] px-6 font-semibold text-[var(--brand-ink)] hover:brightness-110">
        <PlayCircle className="h-5 w-5" aria-hidden />{t.watch}
      </Link>
      <Link href={`${ROUTES.ANIME_DETAILS}/${id}`}
        className="inline-flex h-12 items-center gap-2 rounded-[var(--kit-radius)] bg-secondary px-6 font-semibold hover:bg-[var(--kit-border)]">
        <Info className="h-5 w-5" aria-hidden />{t.details}
      </Link>
    </>
  );
};

const LoadingSkeleton = () => (
  <div className="kit-hero mx-auto flex max-w-6xl items-center gap-10 px-4 pb-6 pt-28 sm:px-6">
    <div className="kit-card aspect-[2/3] w-28 shrink-0 animate-pulse bg-secondary sm:w-40 md:w-56" />
    <div className="flex-1 space-y-4">
      <div className="h-12 w-3/4 animate-pulse rounded-md bg-secondary" />
      <div className="h-6 w-1/2 animate-pulse rounded-md bg-secondary" />
    </div>
  </div>
);

export default HeroSection;
