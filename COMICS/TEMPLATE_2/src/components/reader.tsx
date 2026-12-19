"use client";
import Link from "@/components/link";
import { BookX, ChevronLeft, ChevronRight, Info, List, Maximize2, Minimize2, Rows3, Square, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { useWords } from "@/components/use-words";

export type ReaderIssue = { id: string; number: string; name: string };

/** The stage. `pages` is empty today (no source yet); a later task only fills it with picture addresses. */
export function ReaderStage({ pages, mode, cover, backHref, label }: { pages: string[]; mode: "scroll" | "paged"; cover: string; backHref: string; label: string }) {
  const { w, t } = useWords();
  const [at, setAt] = useState(0);
  if (!pages.length) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-4 p-8 text-center">
        {cover ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote catalog pictures
          <img src={cover} alt="" width={120} height={180} className="h-[180px] w-[120px] rounded-lg object-cover opacity-70" />
        ) : <BookX size={48} className="text-muted-foreground" aria-hidden="true" />}
        <p role="status" className="max-w-sm text-lg font-semibold">{w.noPages}</p>
        <Link href={backHref} className="kit-button !rounded-full">{w.series}</Link>
      </div>
    );
  }
  if (mode === "scroll") {
    return (
      <div className="mx-auto flex max-w-3xl flex-col">
        {pages.map((src, i) => (
          // eslint-disable-next-line @next/next/no-img-element -- pages of the reader
          <img key={src} src={src} alt={`${label} ${i + 1}`} width={800} height={1200} loading={i < 2 ? "eager" : "lazy"} className="h-auto w-full" />
        ))}
      </div>
    );
  }
  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center gap-2">
      {/* eslint-disable-next-line @next/next/no-img-element -- pages of the reader */}
      <img src={pages[at]} alt={`${label} ${at + 1}`} width={800} height={1200} className="h-auto max-h-[80vh] w-auto max-w-full" />
      <div className="flex items-center gap-3 pb-2 text-sm">
        <button type="button" className="gc-icon-btn" disabled={at === 0} onClick={() => setAt(at - 1)} aria-label={t.previousShort}><ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" /></button>
        <span>{at + 1} / {pages.length}</span>
        <button type="button" className="gc-icon-btn" disabled={at === pages.length - 1} onClick={() => setAt(at + 1)} aria-label={t.nextShort}><ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" /></button>
      </div>
    </div>
  );
}

/** The reader: stage, bottom toolbar (issue menu, mode, full screen, previous, next) and the details slide-over. */
export function Reader({ pages = [], issues, current, titleId, prev, next, cover, label, children }: {
  pages?: string[]; issues: ReaderIssue[]; current: string; titleId: string; prev: string | null; next: string | null;
  cover: string; label: string; children: React.ReactNode;
}) {
  const { t, w } = useWords();
  const [mode, setMode] = useState<"scroll" | "paged">("scroll");
  const [menu, setMenu] = useState(false);
  const [full, setFull] = useState(false);
  const frame = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === frame.current);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  useEffect(() => {
    if (!menu) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") { setMenu(false); menuButton.current?.focus(); } };
    document.addEventListener("keydown", close);
    return () => document.removeEventListener("keydown", close);
  }, [menu]);

  const toggleFull = () => {
    if (document.fullscreenElement) void document.exitFullscreen();
    else void frame.current?.requestFullscreen?.().catch(() => {});
  };
  const btn = "gc-icon-btn !h-11 !w-11 disabled:opacity-40";
  const go = (href: string | null, label: string, back: boolean) => href
    ? <Link href={href} className={btn} aria-label={label} title={label}>{back ? <ChevronLeft size={20} className="rtl:rotate-180" aria-hidden="true" /> : <ChevronRight size={20} className="rtl:rotate-180" aria-hidden="true" />}</Link>
    : <span className={`${btn} opacity-40`} aria-hidden="true">{back ? <ChevronLeft size={20} className="rtl:rotate-180" /> : <ChevronRight size={20} className="rtl:rotate-180" />}</span>;

  return (
    <div ref={frame} className="gc-stage-paper flex min-h-[70vh] flex-col bg-background">
      <div className="flex-1 p-2 md:p-4"><ReaderStage pages={pages} mode={mode} cover={cover} backHref={`/title/${titleId}`} label={label} /></div>
      <div className="sticky bottom-0 z-10 flex flex-wrap items-center justify-between gap-2 rounded-b-[inherit] border-t border-border bg-card px-3 py-2">
        {menu && (
          <div className="gc-panel absolute bottom-full start-2 z-20 mb-2 max-h-[50vh] w-[min(22rem,calc(100vw-2rem))] overflow-y-auto p-1.5">
            <ul>
              {issues.map((i) => (
                <li key={i.id}>
                  <Link href={`/title/${titleId}/${i.id}`} onClick={() => setMenu(false)} aria-current={i.id === current ? "page" : undefined}
                    className="flex min-h-11 items-center gap-2 rounded-xl px-3 text-sm hover:bg-secondary aria-[current=page]:bg-primary aria-[current=page]:text-primary-foreground">
                    <span className="font-bold">#{i.number}</span><span className="truncate" dir="auto">{i.name}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
        <div className="flex items-center gap-2">
          <button ref={menuButton} type="button" className={btn} aria-expanded={menu} aria-label={w.issueMenu} title={w.issueMenu} onClick={() => setMenu(!menu)}><List size={20} aria-hidden="true" /></button>
          <div className="flex items-center rounded-full border border-border" role="group" aria-label={t.display}>
            <button type="button" aria-pressed={mode === "scroll"} onClick={() => setMode("scroll")} className="gc-chip !min-h-10 gap-1.5"><Rows3 size={16} aria-hidden="true" /><span className="hidden sm:inline">{w.modeScroll}</span><span className="sr-only sm:hidden">{w.modeScroll}</span></button>
            <button type="button" aria-pressed={mode === "paged"} onClick={() => setMode("paged")} className="gc-chip !min-h-10 gap-1.5"><Square size={16} aria-hidden="true" /><span className="hidden sm:inline">{w.modePaged}</span><span className="sr-only sm:hidden">{w.modePaged}</span></button>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button type="button" className={btn} aria-label={w.issueDetails} title={w.issueDetails} onClick={() => dialog.current?.showModal()}><Info size={20} aria-hidden="true" /></button>
          <button type="button" className={btn} aria-label={full ? w.exitFullscreen : w.fullscreen} title={full ? w.exitFullscreen : w.fullscreen} onClick={toggleFull}>
            {full ? <Minimize2 size={20} aria-hidden="true" /> : <Maximize2 size={20} aria-hidden="true" />}
          </button>
          {go(prev, w.prevIssue, true)}
          {go(next, w.nextIssue, false)}
        </div>
      </div>
      <dialog ref={dialog} className="gc-slide" aria-label={w.issueDetails} onClick={(e) => { if (e.target === dialog.current) dialog.current.close(); }}>
        <div className="flex h-full flex-col">
          <div className="flex items-center justify-between border-b border-border px-5 py-3">
            <h2 className="text-lg font-extrabold">{w.issueDetails}</h2>
            <button type="button" className="gc-icon-btn" aria-label={t.close} onClick={() => dialog.current?.close()}><X size={18} aria-hidden="true" /></button>
          </div>
          <div className="flex-1 overflow-y-auto p-5">{children}</div>
        </div>
      </dialog>
    </div>
  );
}
