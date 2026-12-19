"use client";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "@/components/link";
import { useId, useRef } from "react";

/** A shelf of the dashboard: a title and a row that scrolls sideways inside itself, with arrow buttons on computers. */
export function Shelf({ title, more, moreHref, previous, next, children }: {
  title: string; more?: string; moreHref?: string; previous: string; next: string; children: React.ReactNode;
}) {
  const row = useRef<HTMLUListElement>(null);
  const id = useId();
  function scroll(direction: 1 | -1) {
    const element = row.current;
    if (!element) return;
    const rtl = getComputedStyle(element).direction === "rtl";
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    element.scrollBy({ left: direction * (rtl ? -1 : 1) * element.clientWidth * 0.85, behavior: reduce ? "auto" : "smooth" });
  }
  return (
    <section className="lb-shelf" aria-labelledby={id}>
      <header className="lb-shelf-head">
        <h2 id={id} dir="auto">{title}</h2>
        {more && moreHref && <Link href={moreHref} className="lb-shelf-more">{more}</Link>}
        <span className="lb-grow" />
        <div className="lb-shelf-arrows">
          <button type="button" className="lb-ib" onClick={() => scroll(-1)} aria-label={previous}><ChevronLeft size={18} aria-hidden="true" className="rtl:rotate-180" /></button>
          <button type="button" className="lb-ib" onClick={() => scroll(1)} aria-label={next}><ChevronRight size={18} aria-hidden="true" className="rtl:rotate-180" /></button>
        </div>
      </header>
      <ul ref={row} className="lb-shelf-row">{children}</ul>
    </section>
  );
}
