"use client";
// The full-screen reader. `pages` is empty today (no source yet): a later task only fills it.
import { BookOpen, ChevronLeft, ChevronRight, Columns2, SkipBack, SkipForward, X } from "lucide-react";
import Link from "@/components/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { fill, myWords } from "@/lib/words";
import { LogoLoader } from "@/kit/logo-loader";

export type ReaderProps = {
  pages: string[]; // addresses of the page pictures, in reading order
  title: string; // series and issue number
  closeHref: string; // the issue page
  loading?: boolean; // the issue still loads: the logo, not "no pages"
  prevHref?: string; nextHref?: string; // the issues before and after
};

export function ReaderStage({ pages, title, closeHref, loading, prevHref, nextHref }: ReaderProps) {
  const { t, language } = useSite();
  const w = myWords(language);
  const router = useRouter();
  const [index, setIndex] = useState(0);
  const [double, setDouble] = useState(false);
  const close = useRef<HTMLAnchorElement>(null);
  const step = double ? 2 : 1;
  const has = pages.length > 0;
  const rtl = language === "ar";

  // The site frame stays behind: nothing in it can get the focus while the reader is open.
  useEffect(() => {
    const behind = [...document.querySelectorAll("body > header, body > .cx-nav, body > footer, body > .cx-skip, body > aside")];
    behind.forEach((el) => el.setAttribute("inert", ""));
    document.documentElement.style.overflow = "hidden";
    close.current?.focus();
    return () => {
      behind.forEach((el) => el.removeAttribute("inert"));
      document.documentElement.style.overflow = "";
    };
  }, []);

  const go = (way: 1 | -1) => setIndex((i) => Math.max(0, Math.min(Math.max(0, pages.length - 1), i + way * step)));

  useEffect(() => {
    function key(e: KeyboardEvent) {
      if (e.key === "Escape") router.push(closeHref);
      else if (has && (e.key === "ArrowRight" || e.key === "ArrowLeft")) go((e.key === "ArrowRight") === !rtl ? 1 : -1);
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });

  const shown = has ? pages.slice(index, index + step) : [];
  const frames = has ? shown : double ? ["", ""] : [""];

  return (
    <section className="cx-reader" aria-label={w.reader}>
      <div className="cx-reader-bar">
        <Link ref={close} href={closeHref} className="cx-iconbtn" aria-label={w.closeReader} title={w.closeReader}><X size={22} aria-hidden="true" /></Link>
        <h1 className="cx-display" dir="auto">{title}</h1>
        <button type="button" className="cx-iconbtn" aria-pressed={double} aria-label={double ? w.singlePage : w.doublePage}
          title={double ? w.singlePage : w.doublePage} onClick={() => setDouble((d) => !d)}>
          {double ? <BookOpen size={22} aria-hidden="true" /> : <Columns2 size={22} aria-hidden="true" />}
        </button>
      </div>
      <div className="cx-reader-stage" dir="ltr" data-double={double}>
        {frames.map((src, i) => (
          <div key={`${index}-${i}`} className="cx-page" role={src ? undefined : "status"}>
            {src ? <img src={src} alt={fill(w.pageOf, { n: index + i + 1, total: pages.length })} /> : loading ? <LogoLoader /> : <p className="m-0 max-w-[16rem]">{w.noPages}</p>}
          </div>
        ))}
      </div>
      <div className="cx-reader-foot">
        {prevHref ? <Link href={prevHref} className="cx-btn cx-btn-ghost"><SkipBack size={16} className="rtl:rotate-180" aria-hidden="true" />{w.prevIssue}</Link>
          : <span className="cx-btn cx-btn-ghost" aria-disabled="true"><SkipBack size={16} aria-hidden="true" />{w.prevIssue}</span>}
        <button type="button" className="cx-btn" disabled={!has || index === 0} onClick={() => go(-1)}>
          <ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" />{w.prevPage}
        </button>
        {has && <span aria-live="polite" className="cx-display">{fill(w.pageOf, { n: index + 1, total: pages.length })}</span>}
        <button type="button" className="cx-btn" disabled={!has || index + step >= pages.length} onClick={() => go(1)}>
          {w.nextPage}<ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" />
        </button>
        {nextHref ? <Link href={nextHref} className="cx-btn cx-btn-ghost">{w.nextIssue}<SkipForward size={16} className="rtl:rotate-180" aria-hidden="true" /></Link>
          : <span className="cx-btn cx-btn-ghost" aria-disabled="true">{w.nextIssue}<SkipForward size={16} aria-hidden="true" /></span>}
      </div>
      <p className="sr-only">{t.close}</p>
    </section>
  );
}
