import { Star } from "lucide-react";
import Link from "@/components/link";
import { pathOf, type Title } from "@/catalog";
import { SaveButton } from "@/components/save-button";
import type { Words } from "@/kit/text";
import { scoreText } from "@/lib/format";
import { fill, type MyWords } from "@/lib/words";

export type Labels = { t: Words; w: MyWords; language: string };

/** One picture of the gallery: the whole cover with nothing on it; the title, the facts and the heart are under it. */
export function PosterCard({ title, labels, eager = false }: { title: Title; labels: Labels; eager?: boolean }) {
  const { w, language } = labels;
  const facts = [title.year ? String(title.year) : "", title.count ? fill(w.episodesCount, { n: title.count }) : ""].filter(Boolean);
  return (
    <article className="poster group min-w-0">
      <Link href={pathOf(title)} title={title.name} tabIndex={-1} aria-hidden="true" className="block aspect-[2/3] overflow-hidden rounded-2xl bg-secondary">
        {title.cover ? (
          <img src={title.cover} alt="" width={460} height={690} loading={eager ? "eager" : "lazy"} decoding="async"
            className="size-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none" />
        ) : (
          <span className="grid size-full place-items-center text-5xl font-bold text-muted-foreground">{title.name.slice(0, 1)}</span>
        )}
      </Link>
      <div className="mt-2.5 flex items-start gap-1">
        <div className="min-w-0 flex-1">
          <Link href={pathOf(title)} title={title.name} className="line-clamp-2 text-[0.95rem] font-semibold leading-snug hover:underline md:text-base" dir="auto">{title.name}</Link>
          <p className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[0.82rem] text-muted-foreground">
            {facts.map((fact) => <span key={fact}>{fact}</span>)}
            {title.score !== null && (
              <span className="inline-flex items-center gap-1"><Star size={13} aria-hidden="true" className="fill-current" /><span className="sr-only">{labels.t.scoreWord} </span>{scoreText(language, title.score)}</span>
            )}
          </p>
        </div>
        <SaveButton variant="quiet" item={{ id: title.id, title: title.name, poster: title.cover }} />
      </div>
    </article>
  );
}
