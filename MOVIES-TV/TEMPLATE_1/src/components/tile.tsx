"use client";
import { ChevronDown, Play } from "lucide-react";
import Link from "@/components/link";
import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ListButton } from "@/components/list-button";
import { useSite } from "@/components/site-context";
import { duration } from "@/lib/format";
import type { TileData } from "@/lib/tiles";

const DELAY = 450; // the tile waits a short time before it grows: a mouse that only passes does not open it
let closeOther: (() => void) | null = null;

type Spot = { left: number; top: number; width: number };

/** Where the card goes: centered on the tile, wider than the tile, kept inside the screen. */
function place(rect: DOMRect): Spot {
  const screen = document.documentElement.clientWidth;
  const width = Math.min(Math.max(rect.width * 1.42, 288), 400, screen - 16);
  const left = Math.min(Math.max(8, rect.left + rect.width / 2 - width / 2), screen - width - 8);
  return { left, width, top: rect.top + rect.height / 2 - (width * 9) / 32 };
}

function Picture({ item, className = "" }: { item: TileData; className?: string }) {
  return item.image ? (
    <img src={item.image} alt="" width={640} height={360} loading="lazy" decoding="async" className={className} />
  ) : null;
}

/** A 16:9 tile with the title on the picture. After a short delay (mouse) or on keyboard focus it opens a preview card. */
export function Tile({ item, top, rank }: { item: TileData; top?: boolean; rank?: number }) {
  const [spot, setSpot] = useState<Spot | null>(null);
  const li = useRef<HTMLLIElement>(null);
  const link = useRef<HTMLAnchorElement>(null);
  const timer = useRef(0);
  const href = item.href ?? `/title/${item.id}`;
  const hasCard = item.card !== false;

  const close = useCallback(() => {
    window.clearTimeout(timer.current);
    setSpot(null);
  }, []);
  const open = useCallback(() => {
    const rect = (top ? link.current : li.current)?.getBoundingClientRect();
    if (!rect) return;
    closeOther?.();
    closeOther = close;
    setSpot(place(rect));
  }, [close, top]);
  const later = () => {
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(open, DELAY);
  };

  useEffect(() => {
    if (!spot) return;
    const stop = () => close();
    window.addEventListener("scroll", stop, { capture: true, passive: true });
    window.addEventListener("resize", stop);
    return () => {
      window.removeEventListener("scroll", stop, { capture: true });
      window.removeEventListener("resize", stop);
      if (closeOther === close) closeOther = null;
    };
  }, [spot, close]);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const events = hasCard
    ? {
        onPointerEnter: (e: React.PointerEvent) => e.pointerType === "mouse" && later(),
        onPointerLeave: close,
        onFocus: (e: React.FocusEvent) => e.target === link.current && link.current?.matches(":focus-visible") && later(),
        onBlur: (e: React.FocusEvent) => !li.current?.contains(e.relatedTarget as Node | null) && close(),
        onKeyDown: (e: React.KeyboardEvent) => {
          if (e.key === "Escape" && spot) {
            e.stopPropagation();
            close();
            link.current?.focus();
          }
        },
      }
    : {};

  return (
    <li ref={li} className="rw-item" data-top={top ? "" : undefined} {...events}>
      {top ? (
        <div className="top-item" data-long={rank && rank >= 10 ? "" : undefined}>
          <span className="top-num" aria-hidden="true">{rank}</span>
          <Link ref={link} href={href} prefetch={false} onClick={close} className="top-poster" title={item.name} aria-label={`${rank}. ${item.name}`}>
            {item.cover ? <img src={item.cover} alt="" width={300} height={450} loading="lazy" decoding="async" /> : <span className="tile-empty" dir="auto">{item.name}</span>}
          </Link>
        </div>
      ) : (
        <Link ref={link} href={href} prefetch={false} onClick={close} className="tile" title={item.name}>
          <Picture item={item} />
          {!item.image && <span className="tile-empty" dir="auto">{item.name}</span>}
          <span className="tile-fade">
            <span className="tile-name" dir="auto">{item.name}</span>
            {item.badge && <span className="mt-0.5 block text-[0.7rem] font-medium opacity-80">{item.badge}</span>}
          </span>
        </Link>
      )}
      {spot && hasCard && <PreviewCard item={item} spot={spot} href={href} close={close} />}
    </li>
  );
}

function PreviewCard({ item, spot, href, close }: { item: TileData; spot: Spot; href: string; close: () => void }) {
  const { t, m, language } = useSite();
  const card = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = card.current;
    if (!el) return;
    el.showPopover();
    const height = el.offsetHeight;
    el.style.top = `${Math.min(Math.max(8, spot.top), window.innerHeight - height - 8)}px`;
    return () => {
      try { el.hidePopover(); } catch { /* it is already hidden */ }
    };
  }, [spot]);
  const facts = [item.year, item.minutes ? duration(item.minutes, language) : "", item.kind === "TV" ? m.kindSeries : m.kindFilm].filter(Boolean);
  const round = "inline-grid size-9 shrink-0 place-items-center rounded-full border-2 transition-colors focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--kit-text)]";
  return (
    <div ref={card} popover="manual" className="pcard" role="group" aria-label={item.name} style={{ left: spot.left, top: spot.top, width: spot.width }}>
      <Link href={href} prefetch={false} onClick={close} tabIndex={-1} aria-hidden="true" className="relative block aspect-video bg-secondary">
        <Picture item={item} className="size-full object-cover" />
      </Link>
      <div className="flex flex-col gap-2 p-3">
        <div className="flex items-center gap-2">
          <Link href={`${href}/watch`} prefetch={false} onClick={close} aria-label={`${m.play}: ${item.name}`} title={m.play}
            className={`${round} border-foreground bg-foreground text-background hover:opacity-85`}>
            <Play className="size-4 fill-current" aria-hidden="true" />
          </Link>
          <ListButton id={item.id} name={item.name} poster={item.cover || item.image} />
          <Link href={href} prefetch={false} onClick={close} aria-label={`${m.moreInfo}: ${item.name}`} title={m.moreInfo}
            className={`${round} ms-auto border-[color-mix(in_srgb,var(--kit-text)_55%,transparent)] hover:border-foreground`}>
            <ChevronDown className="size-5" aria-hidden="true" />
          </Link>
        </div>
        <p className="line-clamp-1 text-sm font-bold" dir="auto">{item.name}</p>
        {!!facts.length && (
          <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
            {facts.map((f, i) => <span key={i}>{f}</span>)}
            {!!item.score && <span className="font-semibold text-foreground"><span className="sr-only">{t.rating} </span>{item.score}%</span>}
          </p>
        )}
        {!!item.genres.length && <p className="line-clamp-1 text-xs text-muted-foreground">{item.genres.join(" • ")}</p>}
      </div>
    </div>
  );
}
