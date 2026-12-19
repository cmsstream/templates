import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react";
import Link from "@/components/link";
import { count } from "@/lib/format";
import { fill, type T } from "@/lib/words";

const cell = "inline-flex min-h-11 min-w-11 items-center justify-center gap-1 rounded-[var(--r)] border border-border bg-card px-3 text-sm font-semibold tabular-nums hover:bg-secondary md:min-h-9 md:min-w-9";

/** Numbered pages with first and last. The page is in the address (?page=). */
export function Pager({ page, total, hasNext, perPage, link, t, lang }: {
  page: number; total: number | null; hasNext: boolean; perPage: number; link: (page: number) => string; t: T; lang: string;
}) {
  const last = total ? Math.max(1, Math.ceil(total / perPage)) : null;
  const end = last ?? page + (hasNext ? 1 : 0);
  if (end <= 1) return null;
  const from = Math.max(1, Math.min(page - 2, end - 4));
  const numbers = Array.from({ length: Math.min(5, end - from + 1) }, (_, i) => from + i);
  return (
    <nav aria-label={t.pagination} className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
      {page > 1 && (
        <>
          <Link href={link(1)} className={cell} aria-label={t.firstPage} rel="first"><ChevronsLeft className="size-4 rtl:rotate-180" aria-hidden="true" /><span className="hidden sm:inline">{t.firstPage}</span></Link>
          <Link href={link(page - 1)} className={cell} aria-label={t.previous} rel="prev"><ChevronLeft className="size-4 rtl:rotate-180" aria-hidden="true" /></Link>
        </>
      )}
      {numbers.map((n) => (
        <Link
          key={n} href={link(n)} aria-label={fill(t.pageNumber, { n })} aria-current={n === page ? "page" : undefined}
          className={`${cell} ${n === page ? "!border-transparent !bg-primary !text-primary-foreground" : ""}`}
        >{n}</Link>
      ))}
      {hasNext && (
        <Link href={link(page + 1)} className={cell} aria-label={t.next} rel="next"><ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" /></Link>
      )}
      {last && page < last && (
        <Link href={link(last)} className={cell} aria-label={`${t.lastPage}: ${count(last, lang)}`}>
          <span className="hidden sm:inline">{t.lastPage}</span><span className="tabular-nums">{count(last, lang)}</span><ChevronsRight className="size-4 rtl:rotate-180" aria-hidden="true" />
        </Link>
      )}
    </nav>
  );
}
