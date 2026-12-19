"use client";
// "Popular new titles": a blurred cover as the background, the cover at the start side, a numbered slide with arrows.
import Link from "@/components/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight, Star, Users } from "lucide-react";
import { useSite } from "@/components/site-context";
import { CountryTag, Cover, formats } from "@/components/ui";
import { myWords } from "@/lib/words";

export type Slide = {
  id: string; name: string; cover: string; banner: string; text: string; tags: string[]; author: string; country: string;
  score: number | null; popularity: number | null; year: number | null;
};

export function Hero({ slides, title }: { slides: Slide[]; title: string }) {
  const { t, language } = useSite();
  const w = myWords(language);
  const f = formats(language);
  const [i, setI] = useState(0);
  if (!slides.length) return null;
  const go = (n: number) => setI((n + slides.length) % slides.length);
  const s = slides[i];
  return (
    <section aria-label={title} aria-roledescription="carousel" className="dex-card relative isolate overflow-hidden">
      {/* eslint-disable-next-line @next/next/no-img-element -- plain image */}
      {(s.banner || s.cover) && <img key={s.id} src={s.banner || s.cover} alt="" width={1200} height={400} className="absolute inset-0 -z-10 h-full w-full scale-110 object-cover opacity-60 blur-xl" />}
      <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/80 via-black/45 to-black/30" aria-hidden="true" />
      <div className="kit-on-media flex min-h-[15.5rem] gap-4 p-3 sm:min-h-[17rem] sm:p-5" role="group" aria-roledescription="slide" aria-label={`${i + 1} / ${slides.length}`}>
        <Link href={`/title/${s.id}`} className="w-[7.5rem] flex-none self-center sm:w-40" tabIndex={-1} aria-label={s.name}>
          <Cover src={s.cover} eager width={320} height={450} className="shadow-lg" />
        </Link>
        <div className="flex min-w-0 flex-1 flex-col justify-center gap-2">
          <h2 className="dex-clamp text-lg font-extrabold leading-tight [-webkit-line-clamp:2] sm:text-2xl" title={s.name}>
            <Link href={`/title/${s.id}`} className="block py-1 hover:underline" dir="auto">{s.name}</Link>
          </h2>
          <div className="flex flex-wrap items-center gap-1">
            <CountryTag code={s.country} language={language} />
            {s.tags.slice(0, 5).map((tag) => <span key={tag} className="dex-pill !bg-white/20 !text-white">{tag}</span>)}
          </div>
          {s.text && <p className="dex-clamp hidden text-xs leading-relaxed opacity-90 [-webkit-line-clamp:4] sm:block" dir="auto">{s.text}</p>}
          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] opacity-90">
            {s.author && <span>{s.author}</span>}
            {s.year && <span>{s.year}</span>}
            {s.score !== null && <span className="inline-flex items-center gap-1" title={t.scoreWord}><Star size={12} aria-hidden="true" /><span className="sr-only">{t.scoreWord}</span>{f.decimal(s.score / 10)}</span>}
            {s.popularity !== null && <span className="inline-flex items-center gap-1" title={t.users}><Users size={12} aria-hidden="true" /><span className="sr-only">{t.users}</span>{f.compact(s.popularity)}</span>}
          </div>
        </div>
      </div>
      <div className="kit-on-media absolute bottom-2 end-3 flex items-center gap-1.5" aria-live="polite">
        <button type="button" onClick={() => go(i - 1)} aria-label={t.previousSlide} className="dex-icon-btn !h-8 !w-8 !text-white bg-black/40 hover:!bg-black/60"><ChevronLeft size={15} className="rtl:rotate-180" /></button>
        <span className="min-w-12 text-center text-[11px] font-bold tabular-nums">{i + 1} / {slides.length}</span>
        <button type="button" onClick={() => go(i + 1)} aria-label={t.nextSlide} className="dex-icon-btn !h-8 !w-8 !text-white bg-black/40 hover:!bg-black/60"><ChevronRight size={15} className="rtl:rotate-180" /></button>
      </div>
      <p className="sr-only">{w.popularNew}</p>
    </section>
  );
}
