"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "@/components/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { Tile } from "@/components/tile";
import type { TileData } from "@/lib/tiles";

type Props = { id: string; title: string; items: TileData[]; variant?: "tiles" | "top"; href?: string };

/** One row of tiles. It scrolls by whole pages (snap), has side arrows on computers and small page markers. */
export function Row({ id, title, items, variant = "tiles", href }: Props) {
  const { m } = useSite();
  const scroller = useRef<HTMLUListElement>(null);
  const [view, setView] = useState({ start: true, end: false, pages: 1, page: 0 });

  const step = useCallback(() => {
    const el = scroller.current;
    if (!el) return 0;
    const style = getComputedStyle(el);
    return el.clientWidth - parseFloat(style.paddingInlineStart) - parseFloat(style.paddingInlineEnd) + (parseFloat(style.columnGap) || 0);
  }, []);

  const measure = useCallback(() => {
    const el = scroller.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const pos = Math.abs(el.scrollLeft);
    const size = step() || 1;
    setView({ start: pos < 4, end: pos > max - 4, pages: max < 8 ? 1 : Math.ceil(max / size - 0.05) + 1, page: Math.round(pos / size) });
  }, [step]);

  useEffect(() => {
    const el = scroller.current;
    if (!el) return;
    let frame = 0;
    const later = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(measure); };
    measure();
    el.addEventListener("scroll", later, { passive: true });
    const watch = new ResizeObserver(later);
    watch.observe(el);
    return () => { cancelAnimationFrame(frame); el.removeEventListener("scroll", later); watch.disconnect(); };
  }, [measure, items.length]);

  function go(direction: 1 | -1) {
    const el = scroller.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * (rtl ? -1 : 1) * step(), behavior: calm ? "auto" : "smooth" });
  }

  if (!items.length) return null;
  const arrow = "absolute inset-y-0 z-10 hidden w-[var(--gutter)] min-w-9 place-items-center bg-background/55 text-foreground opacity-0 transition-opacity hover:bg-background/75 focus-visible:opacity-100 group-hover/row:opacity-100 pointer-fine:md:grid";
  return (
    <section aria-labelledby={`row-${id}`} className="group/row">
      <div className="flex items-end justify-between gap-3 px-[var(--gutter)]">
        <h2 id={`row-${id}`} className="min-w-0 text-[clamp(1rem,1.6vw,1.4rem)] font-bold leading-tight">
          {href ? (
            <Link href={href} className="group/see inline-flex min-h-8 items-center gap-2 hover:text-foreground">
              <span className="truncate" dir="auto">{title}</span>
              <span className="hidden text-xs font-semibold text-[var(--kit-muted)] opacity-0 transition-opacity group-hover/see:opacity-100 group-focus-visible/see:opacity-100 md:inline">{m.seeAll}</span>
              <ChevronRight className="hidden size-4 self-center opacity-0 transition-opacity group-hover/see:opacity-100 group-focus-visible/see:opacity-100 md:block rtl:rotate-180" aria-hidden="true" />
            </Link>
          ) : title}
        </h2>
        {view.pages > 1 && (
          <p className="hidden gap-0.5 pb-1.5 md:flex" aria-hidden="true">
            {Array.from({ length: Math.min(view.pages, 12) }, (_, i) => (
              <span key={i} className={`h-0.5 w-3 ${i === view.page ? "bg-foreground" : "bg-[color-mix(in_srgb,var(--kit-text)_30%,transparent)]"}`} />
            ))}
          </p>
        )}
      </div>
      <div className="relative">
        {!view.start && (
          <button type="button" onClick={() => go(-1)} aria-label={m.scrollBack} className={`${arrow} start-0`}>
            <ChevronLeft className="size-8 rtl:rotate-180" aria-hidden="true" />
          </button>
        )}
        <ul ref={scroller} className="rw-scroll" tabIndex={-1}>
          {items.map((item, i) => <Tile key={item.id} item={item} top={variant === "top"} rank={i + 1} />)}
        </ul>
        {!view.end && view.pages > 1 && (
          <button type="button" onClick={() => go(1)} aria-label={m.scrollNext} className={`${arrow} end-0`}>
            <ChevronRight className="size-8 rtl:rotate-180" aria-hidden="true" />
          </button>
        )}
      </div>
    </section>
  );
}
