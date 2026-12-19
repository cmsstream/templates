import Link from "@/components/link";
import { ChevronLeft, ChevronRight, ChevronsLeft } from "lucide-react";

type Labels = { nav: string; first: string; prev: string; next: string; page: (n: number) => string };

/** Centered page numbers with first / previous / next. The catalog does not tell the last page, so there is no "last" button. */
export function Pager({ page, hasNext, href, labels }: { page: number; hasNext: boolean; href: (page: number) => string; labels: Labels }) {
  if (page <= 1 && !hasNext) return null;
  const from = Math.max(1, page - 3), to = page + (hasNext ? 1 : 0);
  const numbers = Array.from({ length: to - from + 1 }, (_, i) => from + i);
  const step = (disabled: boolean, target: number, label: string, icon: React.ReactNode) =>
    disabled ? (
      <span className="icon-btn" aria-disabled="true" aria-label={label}>{icon}</span>
    ) : (
      <Link className="icon-btn" href={href(target)} aria-label={label} title={label} rel={target > page ? "next" : "prev"}>{icon}</Link>
    );
  return (
    <nav aria-label={labels.nav} className="mt-6 flex flex-wrap items-center justify-center gap-1.5">
      {step(page <= 1, 1, labels.first, <ChevronsLeft size={18} className="rtl:rotate-180" aria-hidden="true" />)}
      {step(page <= 1, page - 1, labels.prev, <ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" />)}
      {numbers.map((n) => (
        <Link key={n} href={href(n)} aria-current={n === page ? "page" : undefined} aria-label={labels.page(n)}
          className={`icon-btn text-sm tabular-nums ${n === page ? "!border-[var(--brand)] !bg-[var(--brand)] !text-[var(--brand-ink)] font-bold" : ""}`}>{n}</Link>
      ))}
      {step(!hasNext, page + 1, labels.next, <ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" />)}
    </nav>
  );
}
