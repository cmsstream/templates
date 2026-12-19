import Link from "@/components/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { address } from "@/lib/format";

import type { Words } from "@/kit/text";

/** Page links. The address keeps all the other parameters. */
export function Pager({ path, params, page, hasNext, pages, t }: {
  path: string; params: Record<string, string | undefined>; page: number; hasNext: boolean; pages: number | null; t: Pick<Words, "previous" | "next" | "morePages">;
}) {
  if (page <= 1 && !hasNext) return null;
  const to = (n: number) => address(path, { ...params, page: n > 1 ? n : undefined });
  const last = pages ?? page + (hasNext ? 1 : 0);
  const nums = Array.from({ length: 5 }, (_, i) => page - 2 + i).filter((n) => n >= 1 && n <= last);
  const base = "inline-flex min-h-11 min-w-11 items-center justify-center rounded-full px-3 text-sm font-semibold";
  return (
    <nav aria-label={t.morePages} className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 && <Link href={to(page - 1)} rel="prev" className={`${base} border border-border hover:bg-secondary`} aria-label={t.previous}><ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" /></Link>}
      {nums.map((n) => n === page
        ? <span key={n} aria-current="page" className={`${base} bg-primary text-primary-foreground`}>{n}</span>
        : <Link key={n} href={to(n)} className={`${base} hover:bg-secondary`}>{n}</Link>)}
      {hasNext && <Link href={to(page + 1)} rel="next" className={`${base} border border-border hover:bg-secondary`} aria-label={t.next}><ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" /></Link>}
    </nav>
  );
}
