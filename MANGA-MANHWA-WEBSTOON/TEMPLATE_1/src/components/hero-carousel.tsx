"use client";
// The promotional carousel: banner cards, a picture on one side and a flat color on the other.
import { useEffect, useRef, useState } from "react";
import Link from "@/components/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

export type Slide = { id: string; href: string; name: string; genre: string; author: string; text: string; picture: string; color: string; panel: string };

export function HeroCarousel({ slides, readLabel }: { slides: Slide[]; readLabel: string }) {
  const track = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const { t, language } = useSite();
  const w = myWords(language);
  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const onScroll = () => setIndex(Math.round(Math.abs(el.scrollLeft) / el.clientWidth));
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => el.removeEventListener("scroll", onScroll);
  }, []);
  function go(to: number) {
    const el = track.current;
    if (!el) return;
    const rtl = getComputedStyle(el).direction === "rtl";
    const target = Math.max(0, Math.min(slides.length - 1, to));
    el.scrollTo({ left: target * el.clientWidth * (rtl ? -1 : 1), behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  }
  if (!slides.length) return null;
  const button = "absolute top-1/2 z-10 hidden size-11 -translate-y-1/2 place-items-center rounded-full bg-black/55 text-white hover:bg-black/75 focus-visible:outline-2 focus-visible:outline-white md:grid";
  return (
    <section aria-roledescription="carousel" aria-label={t.featuredCollection} className="relative">
      <div ref={track} className="flex snap-x snap-mandatory overflow-x-auto rounded-[var(--kit-radius)] [contain:paint] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        {slides.map((s, i) => (
          <article key={s.id} aria-roledescription="slide" aria-label={`${i + 1} / ${slides.length}`}
            className="relative grid w-full shrink-0 snap-start grid-cols-1 md:h-[21rem] md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]" style={{ background: s.panel }}>
            <div className="order-2 flex min-w-0 flex-col justify-center gap-2 px-5 py-5 md:order-1 md:px-10">
              {s.genre && <span className="text-sm font-bold" style={{ color: "color-mix(in srgb, var(--kit-text) 78%, transparent)" }}>{s.genre}</span>}
              <h2 className="line-clamp-2 text-2xl font-black leading-tight md:text-4xl" title={s.name}>
                <Link href={s.href} className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand)]" dir="auto">{s.name}</Link>
              </h2>
              {s.author && <p className="truncate text-sm font-semibold opacity-80">{s.author}</p>}
              {s.text && <p className="line-clamp-2 hidden max-w-md text-sm opacity-80 md:[display:-webkit-box]" dir="auto">{s.text}</p>}
              <span className="mt-2 inline-flex h-11 w-fit items-center rounded-full bg-foreground px-6 text-sm font-extrabold text-background">{readLabel}</span>
            </div>
            <div className="relative order-1 aspect-[16/9] md:order-2 md:aspect-auto">
              {s.picture && (
                <img src={s.picture} alt="" width={900} height={420} loading={i === 0 ? "eager" : "lazy"}
                  className="absolute inset-0 size-full object-cover object-top" />
              )}
            </div>
          </article>
        ))}
      </div>
      <button type="button" onClick={() => go(index - 1)} aria-label={t.previousSlide} className={`${button} md:start-[calc(41.66%+0.75rem)]`}>
        <ChevronLeft size={22} className="rtl:rotate-180" aria-hidden="true" />
      </button>
      <button type="button" onClick={() => go(index + 1)} aria-label={t.nextSlide} className={`${button} end-3`}>
        <ChevronRight size={22} className="rtl:rotate-180" aria-hidden="true" />
      </button>
      <div className="mt-3 flex justify-center gap-1" role="group" aria-label={w.discover}>
        {slides.map((s, i) => (
          <button key={s.id} type="button" onClick={() => go(i)} aria-label={`${i + 1} / ${slides.length}`} aria-current={i === index}
            className="grid size-6 place-items-center focus-visible:outline-2 focus-visible:outline-[var(--brand)]">
            <span className={`block h-1.5 rounded-full transition-all ${i === index ? "w-6 bg-foreground" : "w-1.5 bg-muted-foreground/50"}`} />
          </button>
        ))}
      </div>
    </section>
  );
}
