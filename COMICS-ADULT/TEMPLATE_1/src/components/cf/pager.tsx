import Link from "@/components/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { href } from "@/lib/cf";
import type { MyWords } from "@/lib/words";
import type { Words } from "@/kit/text";

/** Previous and next links that keep the other parameters of the address. */
export function Pager({ base, params, page, hasNext, t, w }: {
  base: string; params: Record<string, string | undefined>; page: number; hasNext: boolean; t: Words; w: MyWords;
}) {
  if (page <= 1 && !hasNext) return null;
  const go = (p: number) => href(base, { ...params, page: p > 1 ? p : undefined });
  return (
    <nav className="cf-pager" aria-label={w.pageWord}>
      {page > 1 ? (
        <Link href={go(page - 1)} rel="prev" className="cf-btn"><ChevronLeft size={18} className="rtl:rotate-180" aria-hidden />{t.previousShort}</Link>
      ) : <span />}
      <span className="cf-bubble cf-bubble-sm" aria-current="page">{w.pageWord} {page}</span>
      {hasNext ? (
        <Link href={go(page + 1)} rel="next" className="cf-btn">{t.nextShort}<ChevronRight size={18} className="rtl:rotate-180" aria-hidden /></Link>
      ) : <span />}
    </nav>
  );
}
