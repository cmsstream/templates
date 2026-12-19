import Link from "@/components/link";
import { href, sortWord, type Params } from "@/lib/ui";
import type { MyWords } from "@/lib/words";

/** Sort options as small text links, the active one in bold with a dot. */
export function SortLinks({ path, params, sorts, current, w }: { path: string; params: Params; sorts: string[]; current: string; w: MyWords }) {
  return (
    <nav aria-label={w.sortPopular} className="flex flex-wrap items-center gap-x-1 text-sm">
      {sorts.map((s) => (
        <Link key={s} href={href(path, { ...params, sort: s, page: undefined })} aria-current={s === current ? "true" : undefined} scroll={false}
          className={`inline-flex min-h-8 items-center gap-1.5 rounded-full px-2.5 focus-visible:outline-2 focus-visible:outline-[var(--brand)] ${s === current ? "font-extrabold text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          {s === current && <span aria-hidden="true" className="size-1.5 rounded-full bg-foreground" />}
          {sortWord(w, s)}
        </Link>
      ))}
    </nav>
  );
}
