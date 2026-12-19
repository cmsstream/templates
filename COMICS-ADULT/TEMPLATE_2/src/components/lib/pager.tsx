import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "@/components/link";
import type { Words } from "@/kit/text";
import { formatNumber } from "@/lib/format";
import { fill, href } from "@/lib/params";
import type { MyWords } from "@/lib/words";

type Props = {
  path: string; params: Record<string, string | number | null | undefined>; page: number; total: number | null; per: number;
  hasNext: boolean; t: Words; w: MyWords; lang: string;
};

/** Page links: used on top and at the bottom of a list. Numbers when the total is known, else only previous and next. */
export function Pager({ path, params, page, total, per, hasNext, t, w, lang }: Props) {
  const pages = total ? Math.max(1, Math.ceil(total / per)) : null;
  if (page <= 1 && !hasNext) return null;
  const to = (n: number) => href(path, { ...params, page: n > 1 ? n : null });
  const shown = new Set<number>();
  if (pages) for (const n of [1, 2, page - 2, page - 1, page, page + 1, page + 2, pages - 1, pages]) if (n >= 1 && n <= pages) shown.add(n);
  const numbers = [...shown].sort((a, b) => a - b);
  const arrow = { size: 16, "aria-hidden": true } as const;
  return (
    <nav className="lb-pager" aria-label={w.pages}>
      {page > 1 ? (
        <Link href={to(page - 1)} rel="prev" className="lb-pg" aria-label={t.previous} title={t.previous}><ChevronLeft {...arrow} className="rtl:rotate-180" /></Link>
      ) : (
        <span className="lb-pg" aria-disabled="true"><ChevronLeft {...arrow} className="rtl:rotate-180" /></span>
      )}
      {pages ? numbers.map((n, i) => (
        <span key={n} className="lb-pg-slot">
          {i > 0 && n - numbers[i - 1] > 1 && <span className="lb-gap" aria-hidden="true">…</span>}
          <Link href={to(n)} className="lb-pg" aria-current={n === page ? "page" : undefined} aria-label={fill(w.pageOf, { n, m: pages })}>{formatNumber(n, lang)}</Link>
        </span>
      )) : <span className="lb-pg-now">{fill(w.pageN, { n: formatNumber(page, lang) })}</span>}
      {hasNext ? (
        <Link href={to(page + 1)} rel="next" className="lb-pg" aria-label={t.next} title={t.next}><ChevronRight {...arrow} className="rtl:rotate-180" /></Link>
      ) : (
        <span className="lb-pg" aria-disabled="true"><ChevronRight {...arrow} className="rtl:rotate-180" /></span>
      )}
    </nav>
  );
}
