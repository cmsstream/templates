import Link from "@/components/link";
import type { Title } from "@/catalog/types";
import { Cover, PublisherMark } from "@/components/cover";
import type { Logos } from "@/components/card-data";
import { issuesText } from "@/lib/format";
import type { MyWords } from "@/lib/words";

/** A result as a row (the list view). */
export function TitleRow({ title, w, language, logos }: { title: Title; w: MyWords; language: string; logos?: Logos }) {
  const count = issuesText(w, language, title.count);
  return (
    <li className="gc-row-item !grid-cols-[auto_1fr]">
      <span className="block aspect-[2/3] w-16 shrink-0 overflow-hidden rounded-lg bg-secondary" aria-hidden="true"><Cover src={title.cover} name={title.name} /></span>
      <div className="min-w-0">
        <h3 className="truncate font-bold" title={title.name}><Link href={`/title/${title.id}`} className="hover:underline" dir="auto">{title.name}</Link></h3>
        <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
          {title.maker && <span className="inline-flex min-w-0 items-center gap-1.5"><PublisherMark name={title.maker.name} logo={logos?.[title.maker.id]} /><span className="truncate" dir="auto">{title.maker.name}</span></span>}
          {title.year && <span>{title.year}</span>}
          {count && <span className="rounded-full bg-secondary px-2 py-0.5 font-semibold text-foreground">{count}</span>}
        </p>
        {title.text && <p className="mt-1 line-clamp-2 text-sm text-muted-foreground" dir="auto">{title.text}</p>}
      </div>
    </li>
  );
}
