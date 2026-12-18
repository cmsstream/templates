"use client";

import { useSite } from "@/components/site-context";

import ContinueWatching from "@/components/continue-watching";
import FeaturedCollection from "@/components/featured-collection";
import { useGetSpotlightAnime } from "@/query/get-spotlight-anime";
import { useGetRecentAnime } from "@/query/get-recent-anime";
import { useGetPopularAnime } from "@/query/get-popular-anime";
import { useGetTrendingAnime } from "@/query/get-trending-anime";
import { useGetUpcomingAnime } from "@/query/get-upcoming-anime";
import dynamic from "next/dynamic";

// Dynamically import components
const HeroSection = dynamic(() => import("@/components/hero-section"));
const LatestEpisodesAnime = dynamic(
  () => import("@/components/latest-episodes-section"),
);
const AnimeSchedule = dynamic(() => import("@/components/anime-schedule"));
const AnimeSections = dynamic(() => import("@/components/anime-sections"));

import React, { useState, useMemo } from "react";
import { HomeSections, KIT_LAYOUTS, type KitItem } from "@/kit/sections";
import { styleOf } from "@/kit/styles";
import { ROUTES } from "@/constants/routes";
import type { MediaList } from "@/types/miruro-api";

/** A title of AniList as a card of the kit sections (ADR-002). */
const kitItem = (anime: MediaList, untitled: string): KitItem => ({
  id: anime.id,
  title: anime.title?.english || anime.title?.romaji || anime.title?.native || untitled,
  href: `${ROUTES.ANIME_DETAILS}/${anime.id}`,
  image: anime.coverImage?.extraLarge || anime.coverImage?.large || "",
  banner: anime.bannerImage,
  meta: [anime.format, anime.seasonYear],
  score: anime.averageScore,
  text: anime.genres?.slice(0, 4).join(" · "),
});


export default function Home() {
  const { t, site } = useSite();
  const layout = site?.style ? styleOf(site.style).layout : "standard";
  const [trendingPage, setTrendingPage] = useState(1);
  const [upcomingPage, setUpcomingPage] = useState(1);

  const { data: spotlightList = [], isLoading: isLoadingSpotlight } =
    useGetSpotlightAnime();
  const { data: recentRes, isLoading: isLoadingRecent } = useGetRecentAnime();
  const { data: popularRes, isLoading: isLoadingPopular } =
    useGetPopularAnime();
  const { data: trendingRes, isLoading: isLoadingTrending } =
    useGetTrendingAnime(trendingPage, 14);
  const { data: upcomingRes, isLoading: isLoadingUpcoming } =
    useGetUpcomingAnime(upcomingPage, 14);

  const recentList = recentRes?.results || [];
  const popularList = popularRes?.results || [];
  const trendingList = trendingRes?.results || [];
  const upcomingList = upcomingRes?.results || [];

  // Store first 3 records into dedicated variables so pagination page changes in other sections don't re-trigger FeaturedCollection
  const featuredFavoriteList = useMemo(
    () => popularList.slice(0, 3),
    [popularList.length > 0 ? popularList[0]?.id : null],
  );
  const featuredPopularList = useMemo(
    () => popularList.slice(3, 6),
    [popularList.length > 0 ? popularList[0]?.id : null],
  );
  const featuredRecentList = useMemo(
    () => recentList.slice(0, 3),
    [recentList.length > 0 ? recentList[0]?.id : null],
  );

  // A layout style (ADR-002): the hero of the template, then the sections of the kit.
  if (KIT_LAYOUTS.includes(layout)) {
    const items = (list: MediaList[]) => list.map((anime) => kitItem(anime, t.untitled));
    return (
      <div className="flex flex-col">
        <HeroSection spotlightAnime={spotlightList} isDataLoading={isLoadingSpotlight} />
        <ContinueWatching loading={false} />
        <HomeSections
          labels={{ score: t.scoreWord }}
          sections={[
            { key: "recent", title: t.recentReleases, items: items(recentList) },
            { key: "trending", title: t.trendingAnime, items: items(trendingList) },
            { key: "popular", title: t.mostPopular, items: items(popularList.slice(0, 10)), kind: "ranking" },
            { key: "upcoming", title: t.upcomingAnime, items: items(upcomingList) },
          ]}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col bg-card">
      <HeroSection
        spotlightAnime={spotlightList}
        isDataLoading={isLoadingSpotlight}
      />

      <LatestEpisodesAnime loading={isLoadingRecent} />

      <ContinueWatching loading={false} />

      <FeaturedCollection
        loading={isLoadingPopular || isLoadingRecent}
        featuredAnime={[
          {
            title: t.mostFavorite,
            anime: featuredFavoriteList,
          },
          {
            title: t.mostPopular,
            anime: featuredPopularList,
          },
          {
            title: t.recentCompleted,
            anime: featuredRecentList,
          },
        ]}
      />

      <AnimeSections
        title={t.trendingAnime}
        animeList={trendingList}
        loading={isLoadingTrending}
        page={trendingPage}
        hasNextPage={trendingRes?.hasNextPage}
        onPageChange={(p) => setTrendingPage(p)}
      />


      <AnimeSchedule />

      <AnimeSections
        title={t.upcomingAnime}
        animeList={upcomingList}
        loading={isLoadingUpcoming}
        page={upcomingPage}
        hasNextPage={upcomingRes?.hasNextPage}
        onPageChange={(p) => setUpcomingPage(p)}
      />
    </div>
  );
}
