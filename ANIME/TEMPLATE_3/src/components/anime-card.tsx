// AniMovie "ticket" card: the poster with a type pill, then the title, the year and a full-width watch button.
// The poster lifts a little on hover; the surface, radius and border come from the style (.kit-card).
import { useSite } from "@/components/site-context";
import React from "react";
import Link from "next/link";
import { PlayCircle } from "lucide-react";

import { cn, formatSecondsToMMSS } from "@/lib/utils";
import { WatchHistory } from "@/hooks/use-get-bookmark";
import { Progress } from "./ui/progress";
import { ROUTES } from "@/constants/routes";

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

/** The watch page of a title, from its detail address (/anime/<id>). */
const watchHref = (href?: string) => {
  const id = href?.match(/\/anime\/(\d+)/)?.[1];
  return id ? `${ROUTES.WATCH}?anime=${id}&ep=1` : href || "#";
};

const AnimeCard = ({ displayDetails = true, variant = "sm", ...props }: Props) => {
  const { t } = useSite();
  const current = typeof props.watchDetail?.current === "number" ? props.watchDetail.current : 0;
  const total = typeof props.watchDetail?.timestamp === "number" && props.watchDetail.timestamp > 0 ? props.watchDetail.timestamp : 0;
  const percentage = total > 0 ? (Math.min(current, total) / total) * 100 : 0;
  const poster = (
    <span className="relative block aspect-[2/3] overflow-hidden bg-muted">
      {/* eslint-disable-next-line @next/next/no-img-element -- plain image: the same in the static build */}
      <img src={props.poster} alt={displayDetails ? "" : props.title} loading="lazy" decoding="async" width={460} height={690}
        className="h-full w-full object-cover" />
      {props.format && (
        <span className="absolute right-2 top-2 rounded-full bg-[var(--brand)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--brand-ink)]">
          {props.format === "TV" && props.year ? `TV ${props.year}` : props.format}
        </span>
      )}
      {props.watchDetail && (
        <span className="absolute inset-x-0 bottom-0"><Progress value={percentage} className="h-1 rounded-none" /></span>
      )}
    </span>
  );

  if (!displayDetails) {
    return (
      <Link href={props.href as string} className={cn("kit-card block overflow-hidden", variant === "lg" && "w-[12rem] md:w-[16rem] shrink-0", props.className)}>
        {poster}
      </Link>
    );
  }

  const continueHref = props.watchDetail ? props.href : undefined;
  return (
    <article className={cn("kit-card group flex w-full flex-col overflow-hidden transition-transform duration-200 hover:-translate-y-1 motion-reduce:transition-none motion-reduce:hover:translate-y-0", props.className)}>
      <Link href={props.href as string} className="block focus-visible:outline-2 focus-visible:outline-[var(--brand)]">
        {poster}
      </Link>
      <div className="flex flex-1 flex-col gap-1 p-3">
        <Link href={props.href as string} className="truncate font-semibold hover:text-[var(--brand)]" title={props.title}>
          {props.title}
        </Link>
        <p className="flex min-h-4 flex-wrap gap-x-3 text-xs text-[var(--kit-muted)]">
          {props.year && <span>{props.year}</span>}
          {props.episodeCard && !!props.episodes && <span>{t.epShort} {props.episodes}</span>}
          {!!props.score && <span><span aria-hidden="true">★ </span>{props.score}%<span className="sr-only"> {t.scoreWord}</span></span>}
          {props.subTitle && <span className="truncate">{props.subTitle}</span>}
          {props.watchDetail && (
            <span>{t.episode} {props.watchDetail.episodeNumber}, {formatSecondsToMMSS(props.watchDetail.current)}</span>
          )}
        </p>
        <Link
          href={continueHref || watchHref(props.href)}
          className="mt-auto flex h-9 items-center justify-center gap-2 rounded-[var(--kit-radius)] border border-[var(--brand)] text-sm font-semibold text-[var(--brand)] transition-colors hover:bg-[var(--brand)] hover:text-[var(--brand-ink)]"
        >
          <PlayCircle className="h-4 w-4" aria-hidden />
          {props.watchDetail ? t.continueWatching : t.watch}
          <span className="sr-only">: {props.title}</span>
        </Link>
      </div>
    </article>
  );
};

export default AnimeCard;
