// anirohi card, quiet: the poster with a small blurred chip, a muted title that lights up on hover, one line of
// details. Radius from the style.
import { useSite } from "@/components/site-context";
import React from "react";
import Link from "next/link";

import { cn, formatSecondsToMMSS } from "@/lib/utils";
import { WatchHistory } from "@/hooks/use-get-bookmark";

type Props = {
  className?: string;
  poster: string;
  title: string;
  episodeCard?: boolean;
  episodes?: number | null;
  score?: number | null;
  format?: string | null;
  subTitle?: string;
  year?: number | null;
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
  const chip = props.watchDetail
    ? `${t.epShort} ${props.watchDetail.episodeNumber}`
    : props.episodeCard && props.episodes ? `${t.epShort} ${props.episodes}` : null;
  const line = props.watchDetail
    ? `${formatSecondsToMMSS(props.watchDetail.current)} / ${formatSecondsToMMSS(props.watchDetail.timestamp)}`
    : [props.format, props.year, props.score ? `${props.score}%` : null].filter(Boolean).join(", ");

  return (
    <Link href={props.href as string}
      className={cn("group block w-full", !displayDetails && variant === "lg" && "w-[12rem] md:w-[16rem] shrink-0", props.className)}>
      <span className="relative block aspect-[3/4] overflow-hidden rounded-[var(--kit-radius)] bg-secondary">
        {/* eslint-disable-next-line @next/next/no-img-element -- plain image: the same in the static build */}
        <img src={props.poster} alt={displayDetails ? "" : props.title} loading="lazy" decoding="async" width={460} height={613}
          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none" />
        {chip && (
          <span className="absolute left-2 top-2 rounded bg-background/80 px-2 py-0.5 text-xs font-medium backdrop-blur-sm">{chip}</span>
        )}
        {props.watchDetail && (
          <span className="absolute inset-x-0 bottom-0 h-1 bg-[var(--kit-text)]/20">
            <span className="block h-full bg-[var(--brand)]" style={{ width: `${percentage}%` }} />
          </span>
        )}
      </span>
      {displayDetails && (
        <>
          <span className="mt-2 line-clamp-1 text-sm text-[var(--kit-muted)] transition-colors group-hover:text-[var(--kit-text)]">{props.title}</span>
          {(line || props.subTitle) && <span className="block truncate text-xs text-[var(--kit-muted)]/70">{line || props.subTitle}</span>}
        </>
      )}
    </Link>
  );
};

export default AnimeCard;
