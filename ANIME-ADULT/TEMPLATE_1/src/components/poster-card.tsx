import { ExternalLink, Star } from "lucide-react";
import Link from "@/components/link";
import { pathOf, type Title } from "@/catalog";
import { SaveButton } from "@/components/save-button";
import type { Words } from "@/kit/text";
import { scoreText } from "@/lib/format";
import { fill, type MyWords } from "@/lib/words";

export type Labels = { t: Words; w: MyWords; language: string };

/** Tall poster: a plate with the title at the bottom edge; on hover or focus a panel slides up with the facts. */
export function PosterCard({ title, labels, eager = false }: { title: Title; labels: Labels; eager?: boolean }) {
  const { w, language } = labels;
  const facts = [
    title.count ? fill(w.episodesCount, { n: title.count }) : "",
    title.score !== null ? `${scoreText(language, title.score)} / 10` : "",
  ].filter(Boolean);
  return (
    <article className="poster group relative">
      <Link href={pathOf(title)} title={title.name} className="poster-cover relative block aspect-[2/3] overflow-hidden rounded-xl bg-secondary">
        {title.cover ? (
          <img src={title.cover} alt="" width={230} height={345} loading={eager ? "eager" : "lazy"} decoding="async"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none" />
        ) : (
          <span aria-hidden="true" className="grid size-full place-items-center text-4xl font-bold text-muted-foreground">{title.name.slice(0, 1)}</span>
        )}
        <span className="poster-plate kit-on-media absolute inset-x-1.5 bottom-1.5 rounded-lg bg-black/60 px-2.5 py-1.5 backdrop-blur-sm">
          <span className="line-clamp-2 text-[0.8rem] font-semibold leading-snug" dir="auto">{title.name}</span>
          {title.year ? <span className="block text-[0.7rem] opacity-80">{title.year}</span> : null}
        </span>
        {title.score !== null && (
          <span className="kit-on-media absolute start-2 top-2 inline-flex items-center gap-1 rounded-full bg-black/60 px-2 py-0.5 text-[0.7rem] font-semibold backdrop-blur-sm">
            <Star size={11} aria-hidden="true" className="fill-current" />{scoreText(language, title.score)}
          </span>
        )}
      </Link>
      <div className="poster-panel kit-on-media pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-2 rounded-b-xl bg-gradient-to-t from-black/95 via-black/85 to-black/60 p-3 pt-10 opacity-0">
        <p className="line-clamp-2 text-sm font-semibold leading-snug" dir="auto">{title.name}</p>
        {title.genres.length > 0 && <p className="line-clamp-2 text-[0.72rem] opacity-80">{title.genres.slice(0, 3).join(" · ")}</p>}
        {(facts.length > 0 || title.maker) && (
          <p className="text-[0.72rem] opacity-90">
            {[...facts, title.maker?.name].filter(Boolean).join(" · ")}
          </p>
        )}
        <div className="pointer-events-auto flex items-center gap-2">
          <Link href={pathOf(title)} className="inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--brand)] px-3 text-sm font-semibold text-[var(--brand-ink)]">
            <ExternalLink size={15} aria-hidden="true" />{w.open}<span className="sr-only" dir="auto"> {title.name}</span>
          </Link>
          <SaveButton item={{ id: title.id, title: title.name, poster: title.cover }} />
        </div>
      </div>
    </article>
  );
}
