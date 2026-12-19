"use client";
// A sideways row that scrolls inside itself. On computers there are arrow buttons.
import { useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSite } from "@/components/site-context";

export function ScrollRow({ children, label }: { children: React.ReactNode; label: string }) {
  const { t } = useSite();
  const ref = useRef<HTMLUListElement>(null);
  const move = (dir: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: dir * rtl * el.clientWidth * 0.85, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div className="group relative">
      <ul ref={ref} className="dex-hscroll" aria-label={label} tabIndex={0}>{children}</ul>
      <button type="button" onClick={() => move(-1)} aria-label={t.previousShort}
        className="dex-btn absolute start-1 top-[30%] hidden h-9 w-9 !p-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 lg:inline-flex"><ChevronLeft size={16} className="rtl:rotate-180" /></button>
      <button type="button" onClick={() => move(1)} aria-label={t.nextShort}
        className="dex-btn absolute end-1 top-[30%] hidden h-9 w-9 !p-0 opacity-0 group-hover:opacity-100 focus-visible:opacity-100 lg:inline-flex"><ChevronRight size={16} className="rtl:rotate-180" /></button>
    </div>
  );
}
