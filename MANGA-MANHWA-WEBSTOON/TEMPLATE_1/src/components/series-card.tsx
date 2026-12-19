import Link from "@/components/link";
import { pathOf, type Title } from "@/catalog";
import { Cover } from "./cover";
import { accent, authorLine } from "@/lib/ui";

/** Square cover, title under it, the genre as a small colored word. No score badge on the picture. */
export function SeriesCard({ title, eager = false, author = false }: { title: Title; eager?: boolean; author?: boolean }) {
  const by = author ? authorLine(title) : "";
  return (
    <Link href={pathOf(title)} title={title.name} className="group block min-w-0 rounded-[var(--kit-radius)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]">
      <span className="block overflow-hidden rounded-[var(--kit-radius)]">
        <Cover src={title.cover} name={title.name} color={title.color} eager={eager}
          className="transition-transform duration-[var(--kit-motion)] group-hover:scale-[1.04]" />
      </span>
      <span className="mt-2 line-clamp-2 text-[0.95rem] font-extrabold leading-snug" dir="auto">{title.name}</span>
      {title.genres[0] && <span className="mt-0.5 block truncate text-[0.8rem] font-bold" style={{ color: accent(title.color) }}>{title.genres[0]}</span>}
      {by && <span className="block truncate text-xs text-muted-foreground">{by}</span>}
    </Link>
  );
}
