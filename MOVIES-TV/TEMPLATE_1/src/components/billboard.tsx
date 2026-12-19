import { Info, Play } from "lucide-react";
import Link from "@/components/link";
import type { Title } from "@/catalog/types";
import { ListButton } from "@/components/list-button";
import { duration } from "@/lib/format";
import { fact } from "@/lib/tiles";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

type Props = { title: Title & { facts?: { key: string; value: string }[] }; language: string };

/** The big picture at the top of the home page: backdrop, title (logo), short text, two buttons, maturity mark at the edge. */
export function Billboard({ title, language }: Props) {
  const t = wordsFor(language);
  const m = myWords(language);
  const rated = fact({ facts: title.facts ?? [] }, "Rated");
  const meta = [title.year, title.kind === "TV" ? m.kindSeries : m.kindFilm, duration(title.minutes, language), ...title.genres.slice(0, 2)].filter(Boolean);
  return (
    <section aria-label={title.name} className="kit-on-media relative isolate flex min-h-[34rem] items-end overflow-hidden bg-[var(--kit-surface-2)] h-[clamp(34rem,100svh,64rem)]">
      <img src={title.banner} alt="" width={1280} height={720} fetchPriority="high" decoding="async" className="absolute inset-0 -z-20 size-full object-cover object-[50%_20%]" />
      <div className="nf-fade-side absolute inset-0 -z-10" aria-hidden="true" />
      <div className="nf-fade-bottom nf-fade-strip absolute inset-0 -z-10" aria-hidden="true" />
      <div className="relative w-full px-[var(--gutter)] pb-[clamp(7rem,16vw,13rem)] pt-32">
        <div className="max-w-[min(38rem,100%)]">
          <h1 className="m-0">
            {title.logo ? (
              <img src={title.logo} alt={title.name} width={500} height={200} className="max-h-[clamp(5rem,16vw,10rem)] w-auto max-w-full object-contain object-left rtl:object-right" />
            ) : (
              <span className="block text-[clamp(2.2rem,6vw,4.6rem)] font-black leading-[0.95] tracking-tight [text-shadow:0_2px_24px_rgb(0_0_0/0.5)] [overflow-wrap:anywhere]" dir="auto">{title.name}</span>
            )}
          </h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm font-semibold opacity-90">
            {meta.map((x, i) => <span key={i}>{x}</span>)}
            {rated && <span className="border border-white/60 px-1.5 text-xs md:hidden"><span className="sr-only">{t.rated}: </span>{rated}</span>}
          </p>
          {title.text && <p className="mt-3 line-clamp-3 text-[clamp(0.9rem,1.3vw,1.15rem)] leading-snug [text-shadow:0_1px_12px_rgb(0_0_0/0.6)]" dir="auto">{title.text}</p>}
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link href={`/title/${title.id}/watch`} className="inline-flex min-h-11 items-center gap-2 rounded-[calc(var(--kit-radius)*0.5)] bg-white px-6 font-bold text-black hover:bg-white/80 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white md:min-h-12 md:px-8 md:text-lg">
              <Play className="size-6 fill-current" aria-hidden="true" />{m.play}
            </Link>
            <Link href={`/title/${title.id}`} prefetch={false} className="inline-flex min-h-11 items-center gap-2 rounded-[calc(var(--kit-radius)*0.5)] bg-white/30 px-6 font-bold text-white backdrop-blur hover:bg-white/20 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-white md:min-h-12 md:px-8 md:text-lg">
              <Info className="size-6" aria-hidden="true" />{m.moreInfo}
            </Link>
            <ListButton id={title.id} name={title.name} poster={title.cover || title.banner} variant="media" />
          </div>
        </div>
      </div>
      {rated && (
        <p className="absolute bottom-[clamp(7rem,15vw,12rem)] hidden md:block end-0 z-10 border-s-[3px] border-white/70 bg-black/45 py-1.5 pe-[var(--gutter)] ps-4 text-sm font-semibold backdrop-blur">
          <span className="sr-only">{t.rated}: </span>{rated}
        </p>
      )}
    </section>
  );
}
