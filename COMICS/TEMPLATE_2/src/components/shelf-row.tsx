"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { useWords } from "@/components/use-words";

/** A sideways row that scrolls inside itself, with arrow buttons on computers. */
export function ShelfRow({ children, label }: { children: React.ReactNode; label: string }) {
  const { t } = useWords();
  const row = useRef<HTMLDivElement>(null);
  const move = (way: 1 | -1) => {
    const el = row.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: way * (rtl ? -1 : 1) * el.clientWidth * 0.85, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  const arrow = "gc-icon-btn gc-arrow absolute top-[36%] z-10 bg-background shadow-md";
  return (
    <div className="relative">
      <button type="button" className={`${arrow} start-1`} onClick={() => move(-1)} aria-label={t.previousSlide}>
        <ChevronLeft size={20} className="rtl:rotate-180" aria-hidden="true" />
      </button>
      <div ref={row} className="gc-row" role="group" aria-label={label} tabIndex={0}>{children}</div>
      <button type="button" className={`${arrow} end-1`} onClick={() => move(1)} aria-label={t.nextSlide}>
        <ChevronRight size={20} className="rtl:rotate-180" aria-hidden="true" />
      </button>
    </div>
  );
}
