import { ChevronLeft, ChevronRight } from "lucide-react";
import Link from "@/components/link";
import { wordsFor } from "@/kit/text";

/** Previous and next page as links (the page number is in the address). */
export function Pager({ language, page, hasNext, to }: { language: string; page: number; hasNext: boolean; to: (page: number) => string }) {
  const t = wordsFor(language);
  if (page <= 1 && !hasNext) return null;
  const look = "inline-flex min-h-11 items-center gap-2 rounded-[calc(var(--kit-radius)*0.5)] bg-secondary px-4 text-sm font-semibold hover:brightness-110 focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--kit-text)]";
  return (
    <nav aria-label={t.morePages} className="mt-10 flex items-center justify-center gap-3">
      {page > 1 && <Link href={to(page - 1)} rel="prev" className={look}><ChevronLeft className="size-4 rtl:rotate-180" aria-hidden="true" />{t.previous}</Link>}
      <span className="min-w-8 text-center text-sm text-muted-foreground" aria-current="page">{page}</span>
      {hasNext && <Link href={to(page + 1)} rel="next" className={look}>{t.next}<ChevronRight className="size-4 rtl:rotate-180" aria-hidden="true" /></Link>}
    </nav>
  );
}
