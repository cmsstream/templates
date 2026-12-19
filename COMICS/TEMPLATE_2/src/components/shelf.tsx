import Link from "@/components/link";
import { ArrowRight } from "lucide-react";
import type { Title } from "@/catalog/types";
import { toCard, type Logos } from "@/components/card-data";
import { ShelfRow } from "@/components/shelf-row";
import { TitleCard } from "@/components/title-card";

/** A titled shelf of covers. Server component: the cards are client components. */
export function Shelf({ title, href, seeAll, items, logos, first = false }: {
  title: string; href?: string; seeAll?: string; items: Title[]; logos?: Logos; first?: boolean;
}) {
  if (!items.length) return null;
  return (
    <section aria-labelledby={`shelf-${title}`} className="mt-10">
      <div className="mb-2 flex items-end justify-between gap-3">
        <h2 id={`shelf-${title}`} className="text-xl font-extrabold md:text-2xl" dir="auto">{title}</h2>
        {href && seeAll && (
          <Link href={href} className="inline-flex min-h-8 items-center gap-1 rounded-full px-3 text-sm font-semibold hover:bg-secondary">
            {seeAll}<ArrowRight size={16} className="rtl:rotate-180" aria-hidden="true" />
          </Link>
        )}
      </div>
      <ShelfRow label={title}>
        {items.map((t, i) => <TitleCard key={t.id} title={toCard(t)} logos={logos} priority={first && i < 4} />)}
      </ShelfRow>
    </section>
  );
}
