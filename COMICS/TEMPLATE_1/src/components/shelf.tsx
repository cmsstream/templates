"use client";
// A row that scrolls sideways inside itself, with arrow buttons on computers.
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

export function Shelf({ children, prev, next, label, wide = false }: {
  children: React.ReactNode; prev: string; next: string; label: string; wide?: boolean;
}) {
  const track = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const at = Math.abs(el.scrollLeft);
    setEdge({ start: at < 4, end: at > max - 4 });
  }, []);

  useEffect(() => {
    measure();
    const el = track.current;
    if (!el) return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [measure]);

  function go(way: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: way * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }

  return (
    <div className="cx-shelf">
      <button type="button" className="cx-shelf-btn is-prev" aria-label={prev} onClick={() => go(-1)} disabled={edge.start}>
        <ChevronLeft size={22} className="rtl:rotate-180" aria-hidden="true" />
      </button>
      <ul ref={track} className={`cx-track ${wide ? "is-wide" : ""}`} aria-label={label} onScroll={measure} tabIndex={-1}>{children}</ul>
      <button type="button" className="cx-shelf-btn is-next" aria-label={next} onClick={() => go(1)} disabled={edge.end}>
        <ChevronRight size={22} className="rtl:rotate-180" aria-hidden="true" />
      </button>
    </div>
  );
}
