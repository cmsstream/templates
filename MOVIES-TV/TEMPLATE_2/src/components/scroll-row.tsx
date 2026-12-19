"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";
import { useSite } from "@/components/site-context";

/** A row that scrolls sideways inside itself, with arrow buttons on computers. */
export function ScrollRow({ children, label }: { children: React.ReactNode; label: string }) {
  const { t } = useSite();
  const track = useRef<HTMLDivElement>(null);
  const move = (dir: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl" ? -1 : 1;
    el.scrollBy({ left: dir * rtl * el.clientWidth * 0.8, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  };
  return (
    <div className="mag-scroll">
      <div className="mag-scroll-tools" style={{ justifyContent: "flex-end", marginBottom: "0.5rem" }}>
        <button type="button" className="mag-icon-button" aria-label={t.previousSlide} onClick={() => move(-1)}>
          <ChevronLeft size={20} aria-hidden="true" className="rtl:rotate-180" />
        </button>
        <button type="button" className="mag-icon-button" aria-label={t.nextSlide} onClick={() => move(1)}>
          <ChevronRight size={20} aria-hidden="true" className="rtl:rotate-180" />
        </button>
      </div>
      <div ref={track} className="mag-scroll-track" role="region" aria-label={label} tabIndex={0}>{children}</div>
    </div>
  );
}
