"use client";
// anirohi home: the typographic hero, then dense grids under quiet labels, then the weekly schedule.
// A layout style of the kit (ADR-002) keeps the hero and uses the sections of the kit instead.
import { useSite } from "@/components/site-context";

import ContinueWatching from "@/components/continue-watching";
import { QuietGrid } from "@/components/home-grid";
import { useGetSpotlightAnime } from "@/query/get-spotlight-anime";
import { useGetRecentAnime } from "@/query/get-recent-anime";
import { useGetPopularAnime } from "@/query/get-popular-anime";
import { useGetTrendingAnime } from "@/query/get-trending-anime";
import { useGetUpcomingAnime } from "@/query/get-upcoming-anime";
import dynamic from "next/dynamic";
import React from "react";
import { HomeSections, KIT_LAYOUTS, type KitItem } from "@/kit/sections";
import { styleOf } from "@/kit/styles";
import { ROUTES } from "@/constants/routes";
import type { MediaList } from "@/types/miruro-api";

const HeroSection = dynamic(() => import("@/components/hero-section"));
const AnimeSchedule = dynamic(() => import("@/components/anime-schedule"));

/** A title of AniList as a card of the kit sections (ADR-002). */
const kitItem = (anime: MediaList, untitled: string): KitItem => ({
  id: anime.id,
  title: anime.title?.english || anime.title?.romaji || anime.title?.native || untitled,
  href: `${ROUTES.ANIME_DETAILS}/${anime.id}`,
  image: anime.coverImage?.extraLarge || anime.coverImage?.large || "",
  banner: anime.bannerImage,
  meta: [anime.format, anime.seasonYear],
  score: anime.averageScore,
  text: anime.genres?.slice(0, 4).join(", "),
});

export default function Home() {
  const { t, site } = useSite();
  const layout = site?.style ? styleOf(site.style).layout : "standard";

  const { data: spotlight = [], isLoading: loadingSpotlight } = useGetSpotlightAnime();
  const { data: recentRes, isLoading: loadingRecent } = useGetRecentAnime();
  const { data: popularRes, isLoading: loadingPopular } = useGetPopularAnime();
  const { data: trendingRes, isLoading: loadingTrending } = useGetTrendingAnime(1, 14);
  const { data: upcomingRes, isLoading: loadingUpcoming } = useGetUpcomingAnime(1, 14);

  const recent = recentRes?.results || [];
  const popular = popularRes?.results || [];
  const trending = trendingRes?.results || [];
  const upcoming = upcomingRes?.results || [];

  if (KIT_LAYOUTS.includes(layout)) {
    const items = (list: MediaList[]) => list.map((anime) => kitItem(anime, t.untitled));
    return (
      <div className="flex flex-col">
        <HeroSection spotlightAnime={spotlight} isDataLoading={loadingSpotlight} />
        <ContinueWatching loading={false} />
        <HomeSections
          labels={{ score: t.scoreWord }}
          sections={[
            { key: "recent", title: t.recentReleases, items: items(recent) },
            { key: "trending", title: t.trendingAnime, items: items(trending) },
            { key: "popular", title: t.mostPopular, items: items(popular.slice(0, 10)), kind: "ranking" },
            { key: "upcoming", title: t.upcomingAnime, items: items(upcoming) },
          ]}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-16 pb-6">
      <HeroSection spotlightAnime={spotlight} isDataLoading={loadingSpotlight} />
      <ContinueWatching loading={false} />
      <QuietGrid id="home-trending" title={t.trendingAnime} list={trending} loading={loadingTrending} more={`${ROUTES.SEARCH}?sort=most-watched`} />
      <QuietGrid id="home-recent" title={t.recentReleases} list={recent} loading={loadingRecent} episodes more={`${ROUTES.SEARCH}?sort=recently-updated`} />
      <QuietGrid id="home-popular" title={t.mostPopular} list={popular} loading={loadingPopular} more={`${ROUTES.SEARCH}?sort=score`} />
      <QuietGrid id="home-upcoming" title={t.upcomingAnime} list={upcoming} loading={loadingUpcoming} />
      <AnimeSchedule />
    </div>
  );
}
