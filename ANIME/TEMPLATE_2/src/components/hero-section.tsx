"use client";
// Anistream hero: large screens show the text on the page color (left 40%) and the picture on the right (60%);
// small screens show the text on the picture, white on a dark fade (kit rule). Dots, arrows and a slow autoplay
// that stops on hover, on focus and for "reduced motion".
import { useSite } from "@/components/site-context";

import { Carousel, CarouselApi, CarouselContent, CarouselItem } from "./ui/carousel";
import React, { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Info, Play } from "lucide-react";

import { ROUTES } from "@/constants/routes";
import { MediaList } from "@/types/miruro-api";

type IHeroSectionProps = { spotlightAnime: MediaList[]; isDataLoading: boolean };

const AUTOPLAY_MS = 7000;

const HeroSection = (props: IHeroSectionProps) => {
  const { t } = useSite();
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);
  const paused = useRef(false);

  useEffect(() => {
    if (!api) return;
    const onSelect = () => setCurrent(api.selectedScrollSnap());
    onSelect();
    api.on("select", onSelect);
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return () => void api.off("select", onSelect);
    const timer = window.setInterval(() => !paused.current && !document.hidden && api.scrollNext(), AUTOPLAY_MS);
    return () => {
      window.clearInterval(timer);
      api.off("select", onSelect);
    };
  }, [api]);

  if (props.isDataLoading || !props.spotlightAnime?.length) return <LoadingSkeleton />;
  const slides = props.spotlightAnime;

  return (
    <section
      className="kit-hero relative w-full overflow-hidden lg:h-[540px]"
      aria-roledescription="carousel"
      onMouseEnter={() => (paused.current = true)}
      onMouseLeave={() => (paused.current = false)}
      onFocus={() => (paused.current = true)}
      onBlur={() => (paused.current = false)}
    >
      <Carousel className="h-full w-full" setApi={setApi} opts={{ loop: true }}>
        <CarouselContent className="ml-0 h-full">
          {slides.map((anime, index) => (
            <CarouselItem key={anime.id || index} className="h-full pl-0" aria-roledescription="slide" aria-label={`${index + 1} / ${slides.length}`}>
              <Slide anime={anime} />
            </CarouselItem>
          ))}
        </CarouselContent>
      </Carousel>

      <div className="absolute bottom-5 left-4 z-30 flex items-center gap-2 sm:left-8 rtl:left-auto rtl:right-4 rtl:sm:right-8">
        {slides.map((anime, index) => (
          <button
            key={anime.id || index}
            type="button"
            onClick={() => api?.scrollTo(index)}
            aria-label={`${index + 1} / ${slides.length}`}
            aria-current={current === index}
            className="group flex h-6 w-6 items-center justify-center"
          >
            <span
              className={`block h-2 rounded-full transition-all ${current === index ? "w-5 bg-[var(--brand)]" : "w-2 bg-white/60 lg:bg-[var(--kit-muted)] group-hover:bg-[var(--kit-text)]"}`}
            />
          </button>
        ))}
      </div>
      <div className="absolute bottom-4 right-4 z-30 hidden gap-2 md:flex rtl:left-4 rtl:right-auto">
        <button type="button" onClick={() => api?.scrollPrev()} aria-label={t.previousSlide}
          className="kit-on-media flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/45 hover:bg-black/65">
          <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden />
        </button>
        <button type="button" onClick={() => api?.scrollNext()} aria-label={t.nextSlide}
          className="kit-on-media flex h-10 w-10 items-center justify-center rounded-full border border-white/30 bg-black/45 hover:bg-black/65">
          <ArrowRight className="h-5 w-5 rtl:rotate-180" aria-hidden />
        </button>
      </div>
    </section>
  );
};

const Chips = ({ anime, onMedia }: { anime: MediaList; onMedia?: boolean }) => {
  const { t } = useSite();
  const chip = onMedia
    ? "rounded-md bg-white/15 px-2 py-0.5 text-xs text-white"
    : "rounded-md bg-secondary px-2 py-0.5 text-xs";
  return (
    <div className="flex flex-wrap items-center gap-2">
      {anime.format && <span className={chip}>{anime.format.replace(/_/g, " ")}</span>}
      {!!anime.episodes && <span className={chip}>{t.epShort} {anime.episodes}</span>}
      {anime.seasonYear && <span className={chip}>{anime.season ? `${anime.season} ` : ""}{anime.seasonYear}</span>}
      {!!anime.averageScore && (
        <span className={chip}><span aria-hidden="true">★ </span>{anime.averageScore}%<span className="sr-only"> {t.scoreWord}</span></span>
      )}
    </div>
  );
};

const Actions = ({ anime }: { anime: MediaList }) => {
  const { t } = useSite();
  return (
    <div className="flex flex-wrap items-center gap-3">
      <a href={`${ROUTES.WATCH}?anime=${anime.id}&ep=1`}
        className="rounded-[var(--kit-radius)] inline-flex h-11 items-center gap-2 bg-[var(--brand)] px-6 text-lg font-semibold text-[var(--brand-ink)] hover:brightness-110">
        <Play className="h-5 w-5 fill-current" aria-hidden />{t.watch}
      </a>
      <a href={`${ROUTES.ANIME_DETAILS}/${anime.id}`}
        className="rounded-[var(--kit-radius)] inline-flex h-11 items-center gap-2 border border-current/30 px-4 font-semibold hover:bg-black/10">
        <Info className="h-5 w-5" aria-hidden />{t.details}
      </a>
    </div>
  );
};

const Slide = ({ anime }: { anime: MediaList }) => {
  const { t } = useSite();
  const image = anime.bannerImage || anime.coverImage?.extraLarge || anime.coverImage?.large || "";
  const title = anime.title?.english || anime.title?.romaji || anime.title?.native || t.untitled;
  const genres = anime.genres?.slice(0, 3).join(" · ");

  return (
    <div className="relative flex w-full flex-col lg:h-[540px] lg:flex-row">
      {/* Large screens: the text on the page color. */}
      <div className="relative z-20 hidden w-[40%] flex-col justify-center gap-4 pl-8 pr-6 pt-[72px] lg:flex rtl:pl-6 rtl:pr-8">
        <h1 className="line-clamp-3 text-5xl font-bold leading-tight">{title}</h1>
        <Chips anime={anime} />
        {genres && <p className="text-[var(--kit-muted)]">{genres}</p>}
        <Actions anime={anime} />
      </div>

      <div className="relative h-[62vh] min-h-[380px] w-full lg:h-full lg:min-h-0 lg:w-[60%]">
        {/* eslint-disable-next-line @next/next/no-img-element -- plain image: the same in the static build */}
        <img src={image} alt="" className="h-full w-full object-cover lg:rounded-s-[var(--kit-radius)]" fetchPriority="high" />
        {/* Large screens: the left edge of the picture fades into the page. */}
        <div className="absolute inset-y-0 left-0 hidden w-1/3 bg-gradient-to-r from-background to-transparent lg:block rtl:left-auto rtl:right-0 rtl:bg-gradient-to-l" />
        {/* Small screens: the text on the picture, white on a dark fade. */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/45 to-black/10 lg:hidden" />
        <div className="kit-on-media absolute inset-x-0 bottom-0 z-20 flex flex-col gap-3 px-4 pb-14 sm:px-8 lg:hidden">
          <h1 className="line-clamp-2 text-3xl font-bold leading-tight sm:text-4xl">{title}</h1>
          <Chips anime={anime} onMedia />
          <Actions anime={anime} />
        </div>
      </div>
    </div>
  );
};

const LoadingSkeleton = () => (
  <div className="kit-hero relative flex h-[62vh] min-h-[380px] w-full lg:h-[540px]">
    <div className="hidden w-[40%] flex-col justify-center gap-4 pl-8 pt-[72px] lg:flex">
      <div className="h-14 w-3/4 animate-pulse rounded-md bg-secondary" />
      <div className="h-6 w-1/2 animate-pulse rounded-md bg-secondary" />
      <div className="h-11 w-40 animate-pulse rounded-md bg-secondary" />
    </div>
    <div className="h-full w-full animate-pulse bg-secondary lg:w-[60%] lg:rounded-s-[var(--kit-radius)]" />
  </div>
);

export default HeroSection;
