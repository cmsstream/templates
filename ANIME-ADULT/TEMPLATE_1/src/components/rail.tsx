"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";

/** A row that scrolls inside itself. Arrow buttons on computers; touch and trackpad scroll everywhere. Children are <li>. */
export function Rail({ children, label }: { children: React.ReactNode; label: string }) {
  const { t } = useSite();
  const list = useRef<HTMLUListElement>(null);
  const [edge, setEdge] = useState({ start: true, end: false });
  const measure = useCallback(() => {
    const el = list.current;
    if (!el) return;
    const max = el.scrollWidth - el.clientWidth;
    const at = Math.abs(el.scrollLeft);
    setEdge({ start: at < 4, end: at > max - 4 });
  }, []);
  useEffect(() => {
    measure();
    const el = list.current;
    if (!el) return;
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    // A row of episodes starts with the selected one in the middle.
    const current = el.querySelector<HTMLElement>('[aria-current="true"]');
    if (current) {
      const a = current.getBoundingClientRect(), b = el.getBoundingClientRect();
      el.scrollLeft += a.left - b.left - (el.clientWidth - a.width) / 2;
    }
    return () => watch.disconnect();
  }, [measure]);
  function go(direction: 1 | -1) {
    const el = list.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    const smooth = !matchMedia("(prefers-reduced-motion: reduce)").matches;
    el.scrollBy({ left: direction * rtl * el.clientWidth * 0.85, behavior: smooth ? "smooth" : "auto" });
  }
  const arrow = "absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full border bg-background/90 shadow-lg backdrop-blur transition-opacity hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[var(--brand)] md:grid";
  return (
    <div className="group/rail relative">
      <ul ref={list} onScroll={measure} aria-label={label}
        className="rail flex snap-x gap-3.5 overflow-x-auto pb-3 [contain:paint] md:gap-6">
        {children}
      </ul>
      {!edge.start && (
        <button type="button" onClick={() => go(-1)} aria-label={t.previousSlide} className={`${arrow} start-1`}>
          <ChevronLeft size={20} aria-hidden="true" className="rtl:rotate-180" />
        </button>
      )}
      {!edge.end && (
        <button type="button" onClick={() => go(1)} aria-label={t.nextSlide} className={`${arrow} end-1`}>
          <ChevronRight size={20} aria-hidden="true" className="rtl:rotate-180" />
        </button>
      )}
    </div>
  );
}
