// Anistream card: the poster (3:4), then a footer bar on the surface with the chips and the title.
// The surface, radius, border and shadow come from the style (.kit-card of kit/theme.css).
import { useSite } from "@/components/site-context";
import React from "react";
import Link from "next/link";

import { cn, formatSecondsToMMSS } from "@/lib/utils";
import { WatchHistory } from "@/hooks/use-get-bookmark";
import { Progress } from "./ui/progress";

type Props = {
  className?: string;
  poster: string;
  title: string;
  episodeCard?: boolean;
  episodes?: number | null;
  score?: number | null;
  format?: string | null;
  subTitle?: string;
  displayDetails?: boolean;
  variant?: "sm" | "lg";
  href?: string;
  showGenre?: boolean;
  watchDetail?: WatchHistory | null;
};

const AnimeCard = ({ displayDetails = true, variant = "sm", ...props }: Props) => {
  const { t } = useSite();
  const current = typeof props.watchDetail?.current === "number" ? props.watchDetail.current : 0;
  const total = typeof props.watchDetail?.timestamp === "number" && props.watchDetail.timestamp > 0 ? props.watchDetail.timestamp : 0;
  const percentage = total > 0 ? (Math.min(current, total) / total) * 100 : 0;

  return (
    <Link
      href={props.href as string}
      className={cn([
        "kit-card group flex flex-col overflow-hidden w-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]",
        !displayDetails && variant === "lg" && "w-[12rem] md:w-[16rem] shrink-0",
        props.className,
      ])}
    >
      <span className="relative block aspect-[3/4] overflow-hidden bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- plain image: the same in the static build */}
        <img
          src={props.poster}
          alt={displayDetails ? "" : props.title}
          loading="lazy"
          decoding="async"
          width={460}
          height={613}
          className="h-full w-full object-cover transition duration-300 ease-in-out group-hover:scale-105 group-hover:brightness-75 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
        />
        {props.watchDetail && (
          <span className="absolute inset-x-0 bottom-0">
            <Progress value={percentage} className="h-1 rounded-none" />
          </span>
        )}
      </span>
      {displayDetails && (
        <span className="flex flex-1 flex-col gap-1 px-2 py-2 text-sm">
          <span className="flex w-full items-center gap-1 whitespace-nowrap">
            {props.episodeCard && !!props.episodes && (
              <span className="rounded-[calc(var(--kit-radius)*0.5)] bg-[var(--brand)] px-1.5 text-[11px] font-semibold leading-[21px] text-[var(--brand-ink)]">
                {t.epShort} {props.episodes}
              </span>
            )}
            {!!props.score && (
              <span className="rounded-[calc(var(--kit-radius)*0.5)] bg-secondary px-1.5 text-[11px] font-semibold leading-[21px]">
                <span aria-hidden="true">★ </span>{props.score}%<span className="sr-only"> {t.scoreWord}</span>
              </span>
            )}
            {props.format && <span className="ml-auto text-xs text-muted-foreground">{props.format}</span>}
          </span>
          <b className="line-clamp-2 text-left font-semibold leading-snug">{props.title}</b>
          {props.subTitle && <span className="line-clamp-1 text-xs text-muted-foreground">{props.subTitle}</span>}
          {props.watchDetail && (
            <span className="text-xs text-muted-foreground">
              {t.episode} {props.watchDetail.episodeNumber} · {formatSecondsToMMSS(props.watchDetail.current)} /{" "}
              {formatSecondsToMMSS(props.watchDetail.timestamp)}
            </span>
          )}
        </span>
      )}
    </Link>
  );
};

export default AnimeCard;
