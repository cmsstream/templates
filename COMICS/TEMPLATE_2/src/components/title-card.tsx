"use client";
import Link from "@/components/link";
import { BookOpen, Check, Plus } from "lucide-react";
import { Cover, PublisherMark } from "@/components/cover";
import type { CardTitle, Logos } from "@/components/card-data";
import { useWords } from "@/components/use-words";
import { useFavorites } from "@/kit/favorites";
import { issuesText } from "@/lib/format";

/** A cover on the shelf. Hover or focus shows a quick info panel; on a touch screen a tap opens the title. */
export function TitleCard({ title, logos, priority = false }: { title: CardTitle; logos?: Logos; priority?: boolean }) {
  const { w, language } = useWords();
  const { has, toggle } = useFavorites();
  const saved = has(title.id);
  const href = `/title/${title.id}`;
  const count = issuesText(w, language, title.count);
  return (
    <article className="gc-card group" onKeyDown={(e) => { if (e.key === "Escape") (document.activeElement as HTMLElement | null)?.blur(); }}>
      <Link href={href} className="gc-cover" tabIndex={-1} aria-hidden="true">
        <Cover src={title.cover} name={title.name} priority={priority} sizes="(min-width: 768px) 176px, 152px" />
        {count && <span className="gc-pill-count">{count}</span>}
      </Link>
      <div className="gc-plank" aria-hidden="true" />
      <h3 className="min-h-[2.5rem] text-sm font-bold leading-tight">
        <Link href={href} className="line-clamp-2 py-0.5 hover:underline" title={title.name} dir="auto">{title.name}</Link>
      </h3>
      {title.maker && (
        <p className="mt-1 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          <PublisherMark name={title.maker.name} logo={logos?.[title.maker.id]} />
          <Link href={`/publisher/${title.maker.id}`} className="inline-block truncate py-1.5 hover:underline" title={title.maker.name} dir="auto">{title.maker.name}</Link>
        </p>
      )}
      <div className="gc-pop kit-on-media">
        <p className="text-[0.7rem] font-bold uppercase tracking-wide opacity-80">{w.quickInfo}</p>
        <p className="line-clamp-4">{title.text || w.noDescription}</p>
        <div className="flex flex-wrap gap-1.5">
          <Link href={href} className="gc-pop-btn gc-pop-open"><BookOpen size={14} aria-hidden="true" />{w.open}</Link>
          <button type="button" className="gc-pop-btn gc-pop-save" aria-pressed={saved}
            onClick={() => toggle({ id: title.id, title: title.name, poster: title.cover })}>
            {saved ? <Check size={14} aria-hidden="true" /> : <Plus size={14} aria-hidden="true" />}{saved ? w.savedShort : w.saveShort}
          </button>
        </div>
      </div>
    </article>
  );
}
