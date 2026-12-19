import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "@/components/link";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";

/** Previous and next links; the address keeps all other words. */
export function Pager({ page, hasNext, href, t, w }: {
  page: number; hasNext: boolean; href: (page: number) => string; t: Words; w: MyWords;
}) {
  if (page <= 1 && !hasNext) return null;
  return (
    <nav aria-label={t.morePages} className="mag-pager">
      {page > 1 ? (
        <Link href={href(page - 1)} rel="prev" className="mag-link mag-row-inline">
          <ArrowLeft size={14} aria-hidden="true" className="rtl:rotate-180" /> {t.previousShort}
        </Link>
      ) : <span />}
      <span className="mag-small-caps">{w.pageN.replace("{n}", String(page))}</span>
      {hasNext ? (
        <Link href={href(page + 1)} rel="next" className="mag-link mag-row-inline">
          {t.nextShort} <ArrowRight size={14} aria-hidden="true" className="rtl:rotate-180" />
        </Link>
      ) : <span />}
    </nav>
  );
}
