"use client";
// ani-fire "spotlight" hero: the banner with a dark fade, the rank label and the text at the bottom left (white on the
// fade, kit rule), and a segmented progress bar at the top (one segment for each title, like stories). The active
// segment fills; at its end the next title shows. It stops on hover and on focus; no autoplay for "reduced motion".
import { LogoLoader } from "@/kit/logo-loader";
import { useSite } from "@/components/site-context";

import React, { useState } from "react";
import Link from "next/link";
import { Calendar, Info, PlayCircle, Star, Tv } from "lucide-react";

import { ROUTES } from "@/constants/routes";
import { MediaList } from "@/types/miruro-api";
import { cn } from "@/lib/utils";

type IHeroSectionProps = { spotlightAnime: MediaList[]; isDataLoading: boolean };

const HeroSection = ({ spotlightAnime, isDataLoading }: IHeroSectionProps) => {
  const { t } = useSite();
  const slides = (spotlightAnime || []).slice(0, 6);
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  if (isDataLoading || !slides.length) {
    return <LogoLoader className="kit-hero h-[72vh] max-h-[680px] min-h-[440px] w-full" />;
  }
  const anime = slides[Math.min(index, slides.length - 1)];
  const title = anime.title?.english || anime.title?.romaji || anime.title?.native || t.untitled;
  const image = anime.bannerImage || anime.coverImage?.extraLarge || anime.coverImage?.large || "";

  return (
    <section
      className="kit-hero relative h-[72vh] max-h-[680px] min-h-[440px] w-full overflow-hidden bg-black"
      aria-roledescription="carousel"
      aria-label={t.trendingAnime}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocus={() => setPaused(true)}
      onBlur={() => setPaused(false)}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img key={image} src={image} alt="" className="absolute inset-0 h-full w-full object-cover" fetchPriority="high" />
      <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/45 to-black/30" />
      <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent rtl:bg-gradient-to-l" />

      {/* The progress bar: one segment for each title. */}
      <div className="absolute inset-x-4 top-[4.5rem] z-20 flex gap-1.5 sm:inset-x-8 lg:top-5">
        {slides.map((item, i) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setIndex(i)}
            aria-label={`${i + 1} / ${slides.length}`}
            aria-current={i === index}
            className="group flex h-5 flex-1 items-center"
          >
            <span className="relative block h-1 w-full overflow-hidden rounded-full bg-white/30 group-hover:bg-white/50">
              {i < index && <span className="absolute inset-0 bg-white" />}
              {i === index && (
                <span
                  key={`${item.id}-${index}`}
                  className="t4-fill absolute inset-0 bg-[var(--brand)]"
                  style={{ animationPlayState: paused ? "paused" : "running" }}
                  onAnimationEnd={() => setIndex((index + 1) % slides.length)}
                />
              )}
            </span>
          </button>
        ))}
      </div>

      <div className="kit-on-media absolute inset-x-0 bottom-0 z-10 px-4 pb-8 sm:px-8 sm:pb-12" aria-live="polite">
        <p className="text-sm font-semibold text-[var(--brand)] sm:text-base">#{index + 1} {t.trendingAnime}</p>
        <h1 className="mt-2 line-clamp-2 max-w-4xl text-3xl font-black leading-[1.05] sm:text-5xl lg:text-6xl">{title}</h1>
        <p className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white/85">
          {anime.format && <span className="inline-flex items-center gap-1.5"><Tv className="h-4 w-4" aria-hidden />{anime.format.replace(/_/g, " ")}</span>}
          {anime.seasonYear && <span className="inline-flex items-center gap-1.5"><Calendar className="h-4 w-4" aria-hidden />{anime.seasonYear}</span>}
          {!!anime.averageScore && (
            <span className="inline-flex items-center gap-1.5"><Star className="h-4 w-4" aria-hidden />{anime.averageScore}%<span className="sr-only"> {t.scoreWord}</span></span>
          )}
          {anime.genres?.slice(0, 3).map((g) => <span key={g} className="rounded-sm bg-white/15 px-2 py-0.5">{g}</span>)}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href={`${ROUTES.WATCH}?anime=${anime.id}&ep=1`}
            className="inline-flex h-12 items-center gap-2 rounded-full bg-[var(--brand)] px-6 font-semibold text-[var(--brand-ink)] hover:brightness-110">
            <PlayCircle className="h-5 w-5" aria-hidden />{t.watch}
          </Link>
          <Link href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
            className={cn("inline-flex h-12 items-center gap-2 rounded-full border border-white/40 px-6 font-semibold text-white hover:bg-white/10")}>
            <Info className="h-5 w-5" aria-hidden />{t.details}
          </Link>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;
