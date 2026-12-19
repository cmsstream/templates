"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { useT } from "@/lib/use-t";

/** A row that scrolls sideways inside itself. Arrow buttons appear on computers when there is more to see. */
export function ScrollRow({ children, className = "", listClass = "gap-2" }: { children: React.ReactNode; className?: string; listClass?: string }) {
  const { t } = useT();
  const list = useRef<HTMLUListElement>(null);
  const [more, setMore] = useState({ back: false, forward: false });

  const measure = useCallback(() => {
    const el = list.current;
    if (!el) return;
    const at = Math.abs(el.scrollLeft);
    setMore({ back: at > 2, forward: at + el.clientWidth < el.scrollWidth - 2 });
  }, []);

  useEffect(() => {
    const el = list.current;
    if (!el) return;
    measure();
    const watch = new ResizeObserver(measure);
    watch.observe(el);
    return () => watch.disconnect();
  }, [measure]);

  const go = (way: 1 | -1) => {
    const el = list.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: way * rtl * el.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };

  const arrow = "absolute top-1/2 z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-border bg-card text-foreground shadow-md hover:bg-secondary pointer-fine:grid";
  return (
    <div className={`relative ${className}`}>
      <ul ref={list} onScroll={measure} className={`a1-scroll flex snap-x overflow-x-auto scroll-smooth [contain:paint] ${listClass}`}>{children}</ul>
      {more.back && (
        <button type="button" aria-label={t.scrollBack} onClick={() => go(-1)} className={`${arrow} start-1`}>
          <ChevronLeft className="size-5 rtl:rotate-180" aria-hidden="true" />
        </button>
      )}
      {more.forward && (
        <button type="button" aria-label={t.scrollForward} onClick={() => go(1)} className={`${arrow} end-1`}>
          <ChevronRight className="size-5 rtl:rotate-180" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
