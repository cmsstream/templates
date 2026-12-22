import { ChevronRight } from "lucide-react";
import Link from "@/components/link";
import type { Title } from "@/catalog";
import { PosterCard, type Labels } from "@/components/poster-card";
import { Rail } from "@/components/rail";

/** A section of the home page with a title and a "see all" link. `large` (the first): a row of very big covers with arrows;
 *  the others: a gallery. */
export function HomeRow({ id, heading, href, titles, labels, large = false }: {
  id: string; heading: string; href: string; titles: Title[]; labels: Labels; large?: boolean;
}) {
  if (!titles.length) return null;
  return (
    <section aria-labelledby={id}>
      <div className="mb-4 flex items-end justify-between gap-3">
        <h2 id={id} className={`min-w-0 truncate font-bold ${large ? "text-2xl md:text-3xl" : "text-2xl"}`} dir="auto">{heading}</h2>
        <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
          {labels.w.seeAll}<ChevronRight size={16} aria-hidden="true" className="rtl:rotate-180" />
        </Link>
      </div>
      {large ? (
        <Rail label={heading}>
          {titles.map((title, i) => (
            <li key={title.id} className="w-[clamp(14.5rem,24vw,19rem)] shrink-0 snap-start">
              <PosterCard title={title} labels={labels} eager={i < 4} />
            </li>
          ))}
        </Rail>
      ) : (
        <ul className="gallery gallery-short">
          {titles.slice(0, 12).map((title) => <li key={title.id} className="min-w-0"><PosterCard title={title} labels={labels} /></li>)}
        </ul>
      )}
    </section>
  );
}
