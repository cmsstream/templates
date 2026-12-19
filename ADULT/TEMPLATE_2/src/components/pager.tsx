import { ChevronLeft, ChevronRight } from "lucide-react";
import { countText } from "@/lib/format";
import type { MyWords } from "@/lib/words";

/** Numbered pages as plain links. The last page is known when the catalog gives a total. */
export function Pager({ page, hasNext, total, perPage = 24, href, w, language }: {
  page: number; hasNext: boolean; total: number | null; perPage?: number; href: (n: number) => string; w: MyWords; language: string;
}) {
  const last = total ? Math.max(page, Math.ceil(total / perPage)) : hasNext ? page + 1 : page;
  if (last <= 1) return null;
  const set = new Set([1, last, page - 2, page - 1, page, page + 1, page + 2].filter((n) => n >= 1 && n <= last));
  const numbers = [...set].sort((a, b) => a - b);
  return (
    <nav className="xv-pager" aria-label={w.pages}>
      <ul>
        {page > 1 && <li><a href={href(page - 1)} rel="prev" aria-label={w.page + " " + (page - 1)}><ChevronLeft size={14} className="rtl:rotate-180" aria-hidden /></a></li>}
        {numbers.map((n, i) => (
          <li key={n}>
            {i > 0 && n - numbers[i - 1] > 1 && <span aria-hidden className="xv-gap">…</span>}
            {n === page ? <span aria-current="page" className="xv-now">{countText(n, language)}</span>
              : <a href={href(n)} aria-label={`${w.page} ${n}`}>{countText(n, language)}</a>}
          </li>
        ))}
        {hasNext && <li><a href={href(page + 1)} rel="next" aria-label={w.page + " " + (page + 1)}><ChevronRight size={14} className="rtl:rotate-180" aria-hidden /></a></li>}
      </ul>
    </nav>
  );
}
