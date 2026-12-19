// Small server parts shared by the pages.
import Link from "@/components/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Words } from "@/kit/text";
import { href, type Params } from "@/lib/ui";
import { fill, type MyWords } from "@/lib/words";

export const Container = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`mx-auto w-full max-w-[1200px] px-4 sm:px-6 ${className}`}>{children}</div>
);

export function SectionHead({ title, more, moreLabel, id }: { title: string; more?: string; moreLabel?: string; id?: string }) {
  return (
    <div className="mb-4 flex items-end justify-between gap-4">
      <h2 id={id} className="text-xl font-black tracking-tight md:text-2xl" dir="auto">{title}</h2>
      {more && <Link href={more} className="inline-flex min-h-8 items-center gap-1 text-sm font-bold text-muted-foreground hover:text-foreground">
        {moreLabel}<ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" /></Link>}
    </div>
  );
}

/** The catalog does not answer: the page keeps its frame. */
export function Down({ t, retry }: { t: Words; retry: string }) {
  return (
    <div role="status" className="rounded-[var(--kit-radius)] border border-border bg-secondary/50 px-5 py-10 text-center">
      <p className="mb-4 text-lg font-bold">{t.noCatalog}</p>
      <Link href={retry} className="kit-button">{t.retry}</Link>
    </div>
  );
}

export function Empty({ text, action }: { text: string; action?: { href: string; label: string } }) {
  return (
    <div className="rounded-[var(--kit-radius)] border border-dashed border-border px-5 py-14 text-center">
      <p className="mx-auto max-w-md text-muted-foreground" dir="auto">{text}</p>
      {action && <Link href={action.href} className="kit-button mt-5">{action.label}</Link>}
    </div>
  );
}

export function Pager({ path, params, page, hasNext, t, w }: { path: string; params: Params; page: number; hasNext: boolean; t: Words; w: MyWords }) {
  if (page <= 1 && !hasNext) return null;
  const link = "inline-flex h-11 items-center gap-1 rounded-full border border-border px-5 text-sm font-bold hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[var(--brand)]";
  return (
    <nav aria-label={w.pageN.replace("{n}", String(page))} className="mt-10 flex items-center justify-center gap-3">
      {page > 1 ? <Link href={href(path, { ...params, page: page - 1 })} rel="prev" className={link}><ChevronLeft size={16} className="rtl:rotate-180" aria-hidden="true" />{t.previousShort}</Link>
        : <span aria-hidden="true" className={`${link} invisible`}>{t.previousShort}</span>}
      <span className="min-w-20 text-center text-sm font-bold" aria-current="page">{fill(w.pageN, page)}</span>
      {hasNext ? <Link href={href(path, { ...params, page: page + 1 })} rel="next" className={link}>{t.nextShort}<ChevronRight size={16} className="rtl:rotate-180" aria-hidden="true" /></Link>
        : <span aria-hidden="true" className={`${link} invisible`}>{t.nextShort}</span>}
    </nav>
  );
}

/** A plain tab link with the underline of the active one. */
export function TabLink({ href: to, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
  return (
    <Link href={to} aria-current={on ? "page" : undefined} scroll={false}
      className={`relative inline-flex h-11 shrink-0 items-center px-4 text-[0.95rem] font-extrabold focus-visible:outline-2 focus-visible:outline-[var(--brand)] ${on ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
      {children}
      <span aria-hidden="true" className={`absolute inset-x-4 bottom-0 h-[3px] rounded-t-full ${on ? "bg-foreground" : ""}`} />
    </Link>
  );
}

/** Square grid: 2 columns on a phone, 6 on a computer. */
export const gridClass = "grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-6";
