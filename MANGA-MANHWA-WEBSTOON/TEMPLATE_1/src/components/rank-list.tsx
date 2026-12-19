import Link from "@/components/link";
import { pathOf, type Title } from "@/catalog";
import { Cover } from "./cover";
import { accent, authorLine } from "@/lib/ui";

/** A numbered ranking: big number, small square cover, title, genre. */
export function RankList({ items, label }: { items: Title[]; label: string }) {
  return (
    <ol aria-label={label} className="divide-y divide-border">
      {items.map((t, i) => (
        <li key={t.id}>
          <Link href={pathOf(t)} title={t.name} className="group flex min-h-[4.5rem] items-center gap-3 py-2.5 focus-visible:outline-2 focus-visible:outline-[var(--brand)]">
            <span aria-hidden="true" className="w-8 shrink-0 text-center text-2xl font-black tabular-nums">{i + 1}</span>
            <span className="block w-16 shrink-0 overflow-hidden rounded-lg"><Cover src={t.cover} name={t.name} color={t.color} size={128} /></span>
            <span className="min-w-0">
              <span className="line-clamp-2 font-extrabold leading-snug group-hover:underline" dir="auto">{t.name}</span>
              {t.genres[0] && <span className="block truncate text-sm font-bold" style={{ color: accent(t.color) }}>{t.genres[0]}</span>}
              {authorLine(t) && <span className="block truncate text-xs text-muted-foreground">{authorLine(t)}</span>}
            </span>
          </Link>
        </li>
      ))}
    </ol>
  );
}
