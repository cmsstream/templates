// ani-fire card: no box. The poster (with a thin brand line that grows on hover), then the title and the details
// directly on the page. Radius from the style.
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
  const details = [
    props.format,
    props.year,
    props.episodeCard && props.episodes ? `${t.epShort} ${props.episodes}` : null,
    props.score ? `${props.score}%` : null,
  ].filter(Boolean);

  return (
    <Link
      href={props.href as string}
      className={cn("group block w-full", !displayDetails && variant === "lg" && "w-[12rem] md:w-[16rem] shrink-0", props.className)}
    >
      <span className="relative block aspect-[3/4] overflow-hidden rounded-[var(--kit-radius)] bg-muted">
        {/* eslint-disable-next-line @next/next/no-img-element -- plain image: the same in the static build */}
        <img src={props.poster} alt={displayDetails ? "" : props.title} loading="lazy" decoding="async" width={460} height={613}
          className="h-full w-full object-cover" />
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1 origin-left scale-x-[0.15] bg-[var(--brand)] transition-transform duration-300 group-hover:scale-x-100 motion-reduce:transition-none rtl:origin-right" />
        {props.watchDetail && <span className="absolute inset-x-0 bottom-1"><Progress value={percentage} className="h-1 rounded-none" /></span>}
      </span>
      {displayDetails && (
        <span className="mt-2 block">
          <span className="line-clamp-2 font-semibold leading-snug group-hover:text-[var(--brand)]">{props.title}</span>
          {details.length > 0 && <span className="mt-0.5 block text-xs text-[var(--kit-muted)]">{details.join("  /  ")}</span>}
          {props.subTitle && <span className="block truncate text-xs text-[var(--kit-muted)]">{props.subTitle}</span>}
          {props.watchDetail && (
            <span className="block text-xs text-[var(--kit-muted)]">{t.episode} {props.watchDetail.episodeNumber}, {formatSecondsToMMSS(props.watchDetail.current)}</span>
          )}
        </span>
      )}
    </Link>
  );
};

export default AnimeCard;
