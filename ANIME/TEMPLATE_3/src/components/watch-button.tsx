"use client";

import { useSite } from "@/components/site-context";

import React from "react";
import { CirclePlay } from "lucide-react";
import { ROUTES } from "@/constants/routes";

import { usePathname } from "next/navigation";
import { ButtonLink } from "./common/button-link";
import { useHasAnimeWatched } from "@/hooks/use-is-anime-watched";

import { useGetLastEpisodeWatched } from "@/hooks/use-get-last-episode-watched";

const WatchButton = () => {
  const { t } = useSite();
  const pathName = usePathname();
  const animeId = pathName.split("/")[2];

  const { hasWatchedAnime } = useHasAnimeWatched(animeId);
  const latestEpisodeWatched = useGetLastEpisodeWatched(animeId);

  return (
    <ButtonLink
      href={
        !hasWatchedAnime
          ? `${ROUTES.WATCH}?anime=${animeId}`
          : `${ROUTES.WATCH}?anime=${animeId}&episode=${latestEpisodeWatched}`
      }
      className="max-w-fit text-base"
      LeftIcon={CirclePlay}
    >
      {hasWatchedAnime ? t.continueWatching : t.startWatching}
    </ButtonLink>
  );
};

export default WatchButton;
