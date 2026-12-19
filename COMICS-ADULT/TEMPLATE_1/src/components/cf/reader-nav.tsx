"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useId } from "react";
import { ChevronFirst, ChevronLast, ChevronLeft, ChevronRight } from "lucide-react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

export type Hrefs = { first: string | null; prev: string | null; next: string | null; newest: string | null };
export type Option = { id: string; label: string };

function Step({ to, label, children }: { to: string | null; label: string; children: React.ReactNode }) {
  return to
    ? <Link href={to} className="cf-btn" aria-label={label} title={label}>{children}</Link>
    : <span className="cf-btn cf-btn-off" aria-disabled="true" title={label}>{children}</span>;
}

/** First / previous / archive select / next / newest. Arrow keys go to the previous and next issue. */
export function ReaderNav({ hrefs, options, current, base, keys }: { hrefs: Hrefs; options: Option[]; current: string; base: string; keys?: boolean }) {
  const { language, t } = useSite();
  const w = myWords(language);
  const router = useRouter();
  const id = useId();
  useEffect(() => {
    if (!keys) return;
    const go = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || el?.closest("input, select, textarea, [contenteditable]")) return;
      const to = e.key === "ArrowLeft" ? hrefs.prev : e.key === "ArrowRight" ? hrefs.next : null;
      if (to) router.push(to);
    };
    window.addEventListener("keydown", go);
    return () => window.removeEventListener("keydown", go);
  }, [keys, hrefs.prev, hrefs.next, router]);
  return (
    <nav className="cf-readnav" aria-label={w.issuesWord}>
      <Step to={hrefs.first} label={w.first}><ChevronFirst size={18} className="rtl:rotate-180" aria-hidden /><span>{w.first}</span></Step>
      <Step to={hrefs.prev} label={t.previousShort}><ChevronLeft size={18} className="rtl:rotate-180" aria-hidden /><span>{t.previousShort}</span></Step>
      <label className="cf-readnav-select">
        <span className="sr-only">{w.selectIssue}</span>
        <select id={id} value={current} onChange={(e) => router.push(`${base}/${e.target.value}`)}>
          {options.map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </label>
      <Link href={base} className="cf-btn cf-btn-quiet">{w.archive}</Link>
      <Step to={hrefs.next} label={t.nextShort}><span>{t.nextShort}</span><ChevronRight size={18} className="rtl:rotate-180" aria-hidden /></Step>
      <Step to={hrefs.newest} label={w.newest}><span>{w.newest}</span><ChevronLast size={18} className="rtl:rotate-180" aria-hidden /></Step>
    </nav>
  );
}
