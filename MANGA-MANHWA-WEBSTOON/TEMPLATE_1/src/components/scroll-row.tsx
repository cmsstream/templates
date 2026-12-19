"use client";
// A row that scrolls sideways inside itself, with arrow buttons on computers.
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

const arrow = "absolute z-10 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-border bg-background text-foreground shadow-md hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[var(--brand)] md:grid";

export function ScrollRow({ children, className = "", tabs = false }: { children: React.ReactNode; className?: string; tabs?: boolean }) {
  const track = useRef<HTMLDivElement>(null);
  const { language } = useSite();
  const w = myWords(language);
  function go(direction: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: direction * (rtl ? -1 : 1) * el.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  return (
    <div className={`relative ${className}`}>
      <button type="button" onClick={() => go(-1)} aria-label={w.previousItems} className={`${arrow} start-0 -ms-3 ${tabs ? "top-1/2" : "top-[38%]"}`}>
        <ChevronLeft size={20} className="rtl:rotate-180" aria-hidden="true" />
      </button>
      <div ref={track} className="flex snap-x gap-4 overflow-x-auto pb-2 [contain:paint] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {children}
      </div>
      <button type="button" onClick={() => go(1)} aria-label={w.nextItems} className={`${arrow} end-0 -me-3 ${tabs ? "top-1/2" : "top-[38%]"}`}>
        <ChevronRight size={20} className="rtl:rotate-180" aria-hidden="true" />
      </button>
    </div>
  );
}
