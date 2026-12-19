import { ChevronRight } from "lucide-react";
import Link from "@/components/link";
import type { Title } from "@/catalog";
import { PosterCard, type Labels } from "@/components/poster-card";
import { Rail } from "@/components/rail";

/** One row of tall posters with a title, a "see all" link and arrows. `large` makes the posters bigger (first row). */
export function HomeRow({ id, heading, href, titles, labels, large = false }: {
  id: string; heading: string; href: string; titles: Title[]; labels: Labels; large?: boolean;
}) {
  if (!titles.length) return null;
  return (
    <section aria-labelledby={id} className={large ? "[--card-w:clamp(10.5rem,18vw,15rem)]" : "[--card-w:clamp(9rem,14vw,12.5rem)]"}>
      <div className="mb-3 flex items-end justify-between gap-3">
        <h2 id={id} className={`min-w-0 truncate font-bold ${large ? "text-2xl md:text-3xl" : "text-xl md:text-2xl"}`} dir="auto">{heading}</h2>
        <Link href={href} className="inline-flex min-h-11 shrink-0 items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-foreground">
          {labels.w.seeAll}<ChevronRight size={16} aria-hidden="true" className="rtl:rotate-180" />
        </Link>
      </div>
      <Rail label={heading}>
        {titles.map((title, i) => (
          <li key={title.id} className="w-[var(--card-w)] shrink-0 snap-start">
            <PosterCard title={title} labels={labels} eager={large && i < 4} />
          </li>
        ))}
      </Rail>
    </section>
  );
}
