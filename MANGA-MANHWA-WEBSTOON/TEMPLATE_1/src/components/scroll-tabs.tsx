"use client";
// A tab bar that scrolls sideways, with arrows on computers. The active tab is brought into view.
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

export function ScrollTabs({ children, label }: { children: React.ReactNode; label: string }) {
  const track = useRef<HTMLDivElement>(null);
  const { language } = useSite();
  const w = myWords(language);
  useEffect(() => {
    const el = track.current;
    const active = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && active) el.scrollLeft += active.getBoundingClientRect().left - el.getBoundingClientRect().left - 48;
  }, []);
  function go(direction: 1 | -1) {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    el.scrollBy({ left: direction * (rtl ? -1 : 1) * el.clientWidth * 0.7, behavior: "smooth" });
  }
  const arrow = "hidden size-11 shrink-0 place-items-center text-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-[var(--brand)] md:grid";
  return (
    <div className="flex items-center border-b border-border">
      <button type="button" onClick={() => go(-1)} aria-label={w.previousItems} className={arrow}><ChevronLeft size={20} className="rtl:rotate-180" aria-hidden="true" /></button>
      <nav ref={track} aria-label={label} className="flex min-w-0 flex-1 overflow-x-auto [contain:paint] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">{children}</nav>
      <button type="button" onClick={() => go(1)} aria-label={w.nextItems} className={arrow}><ChevronRight size={20} className="rtl:rotate-180" aria-hidden="true" /></button>
    </div>
  );
}
