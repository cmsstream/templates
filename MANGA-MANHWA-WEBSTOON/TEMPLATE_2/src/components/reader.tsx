"use client";
// The reader screen: a hideable header, the stage, and an openable right-hand menu.
// The settings work on the empty stage and stay in localStorage.
import Link from "@/components/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, Eye, EyeOff, PanelRight, X } from "lucide-react";
import { useSite } from "@/components/site-context";
import { ReaderStage, type Direction, type Fit, type PageStyle, type ReaderSettings } from "@/components/reader-stage";
import { myWords } from "@/lib/words";
import { ShareMenu } from "@/kit/share-menu";

const KEY = "dex:reader";
const DEFAULTS: ReaderSettings = { style: "single", fit: "width", dir: "ltr", hideHeader: false };
const STYLES: PageStyle[] = ["single", "double", "strip"];
const FITS: Fit[] = ["width", "height"];

export type ReaderProps = {
  id: string; title: string; chapter: string; chapterNumber?: string; chapterName: string; chapters: { id: string; number: string }[]; pages: string[];
};

function load(): ReaderSettings {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "{}");
    return {
      style: STYLES.includes(saved.style) ? saved.style : DEFAULTS.style, fit: FITS.includes(saved.fit) ? saved.fit : DEFAULTS.fit,
      dir: saved.dir === "rtl" ? "rtl" : "ltr", hideHeader: saved.hideHeader === true,
    };
  } catch {
    return DEFAULTS;
  }
}

export function Reader({ id, title, chapter, chapterNumber, chapterName, chapters, pages }: ReaderProps) {
  const { t, language } = useSite();
  const w = myWords(language);
  const router = useRouter();
  const [settings, setSettings] = useState<ReaderSettings>(DEFAULTS);
  const [menu, setMenu] = useState(false);
  const [index, setIndex] = useState(0);

  useEffect(() => { setSettings(load()); setMenu(window.matchMedia("(min-width: 1024px)").matches); }, []);
  const change = useCallback((patch: Partial<ReaderSettings>) => {
    setSettings((s) => {
      const next = { ...s, ...patch };
      try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* no storage */ }
      return next;
    });
  }, []);

  const shown = chapterNumber || chapter;
  const at = chapters.findIndex((c) => c.id === chapter);
  const prev = at > 0 ? chapters[at - 1] : null;
  const next = at >= 0 && at < chapters.length - 1 ? chapters[at + 1] : null;
  const open = useCallback((c: { id: string } | null) => { if (c) router.push(`/title/${id}/${encodeURIComponent(c.id)}`); }, [router, id]);
  const step = settings.style === "double" ? 2 : 1;
  const move = useCallback((by: number) => setIndex((i) => Math.max(0, Math.min(Math.max(0, pages.length - 1), i + by * step))), [pages.length, step]);

  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (e.ctrlKey || e.metaKey || e.altKey || /^(INPUT|SELECT|TEXTAREA)$/.test(el.tagName)) return;
      const rtl = settings.dir === "rtl" ? -1 : 1;
      if (e.key === "ArrowRight") move(rtl);
      else if (e.key === "ArrowLeft") move(-rtl);
      else if (e.key === "]") open(next);
      else if (e.key === "[") open(prev);
      else if (e.key === "m") setMenu((m) => !m);
      else if (e.key === "h") change({ hideHeader: !settings.hideHeader });
      else if (e.key === "s") change({ style: STYLES[(STYLES.indexOf(settings.style) + 1) % STYLES.length] });
      else if (e.key === "f") change({ fit: settings.fit === "width" ? "height" : "width" });
      else if (e.key === "Escape" && menu && !window.matchMedia("(min-width: 1024px)").matches) setMenu(false);
      else return;
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [settings, move, open, next, prev, menu, change]);

  const styleLabel = { single: w.psSingle, double: w.psDouble, strip: w.psStrip }[settings.style];
  const fitLabel = settings.fit === "width" ? w.fitWidth : w.fitHeight;
  const dirLabel = settings.dir === "rtl" ? w.dirRtl : w.dirLtr;
  const summary = [styleLabel, fitLabel, dirLabel].join(" · ");
  const seg = (on: boolean) => ({ "aria-pressed": on, className: "dex-btn flex-1" });

  return (
    <div className="flex min-h-dvh flex-col" data-reader>
      {!settings.hideHeader && (
        <header className="flex h-12 flex-none items-center gap-2 border-b border-border bg-card px-2">
          <Link href={`/title/${id}`} className="dex-icon-btn" aria-label={w.backToTitle} title={w.backToTitle}><ArrowLeft size={17} className="rtl:rotate-180" /></Link>
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[13px] font-bold leading-tight" title={title} dir="auto">{title}</h1>
            <p className="truncate text-[11px] text-muted-foreground">{w.chShort} {shown}{chapterName ? ` · ${chapterName}` : ""}</p>
          </div>
          <button type="button" className="dex-icon-btn" onClick={() => open(prev)} disabled={!prev} aria-label={w.prevChapter} title={w.prevChapter}><ChevronLeft size={17} className="rtl:rotate-180" /></button>
          <button type="button" className="dex-icon-btn" onClick={() => open(next)} disabled={!next} aria-label={w.nextChapter} title={w.nextChapter}><ChevronRight size={17} className="rtl:rotate-180" /></button>
          <ShareMenu t={t} title={`${title} - ${w.chShort} ${shown}`} className="dex-icon-btn" compact />
          <button type="button" className="dex-icon-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="reader-menu" aria-label={w.readerMenu} title={w.readerMenu}><PanelRight size={17} /></button>
        </header>
      )}
      <div className="relative flex min-h-0 flex-1">
        <div className="min-w-0 flex-1">
          {settings.hideHeader && (
            <div className="flex justify-end gap-1 p-1">
              <h1 className="sr-only" dir="auto">{title}</h1>
              <Link href={`/title/${id}`} className="dex-icon-btn" aria-label={w.backToTitle}><ArrowLeft size={17} className="rtl:rotate-180" /></Link>
              <ShareMenu t={t} title={`${title} - ${w.chShort} ${shown}`} className="dex-icon-btn" compact />
              <button type="button" className="dex-icon-btn" onClick={() => setMenu((m) => !m)} aria-expanded={menu} aria-controls="reader-menu" aria-label={w.readerMenu}><PanelRight size={17} /></button>
            </div>
          )}
          {!settings.hideHeader && <h2 className="sr-only">{w.rChapter} {shown}</h2>}
          <ReaderStage pages={pages} index={index} settings={settings} emptyText={w.noPages} summary={summary} />
        </div>
        {menu && (
          <aside id="reader-menu" aria-label={w.readerMenu}
            className="fixed inset-y-0 end-0 z-30 flex w-[min(20rem,92vw)] flex-col gap-4 overflow-y-auto border-s border-border bg-card p-3 lg:sticky lg:top-0 lg:z-auto lg:h-dvh lg:flex-none">
            <div className="flex items-center justify-between">
              <h2 className="text-[13px] font-bold">{w.readerMenu}</h2>
              <button type="button" className="dex-icon-btn" onClick={() => setMenu(false)} aria-label={t.close}><X size={16} /></button>
            </div>
            <label className="flex flex-col gap-1 text-xs font-semibold">{w.rChapter}
              <select className="dex-field" value={chapter} onChange={(e) => open({ id: e.target.value })}>
                {!chapters.some((c) => c.id === chapter) && <option value={chapter}>{w.chShort} {shown}</option>}
                {chapters.map((c) => <option key={c.id} value={c.id}>{w.chShort} {c.number}</option>)}
              </select>
            </label>
            <div className="flex gap-2">
              <button type="button" className="dex-btn flex-1" onClick={() => open(prev)} disabled={!prev}><ChevronLeft size={14} className="rtl:rotate-180" />{w.prevChapter}</button>
              <button type="button" className="dex-btn flex-1" onClick={() => open(next)} disabled={!next}>{w.nextChapter}<ChevronRight size={14} className="rtl:rotate-180" /></button>
            </div>
            <label className="flex flex-col gap-1 text-xs font-semibold">{w.rPage}
              <select className="dex-field" value={index} disabled={!pages.length} onChange={(e) => setIndex(Number(e.target.value))}>
                {pages.length ? pages.map((_, i) => <option key={i} value={i}>{i + 1} / {pages.length}</option>) : <option value={0}>-</option>}
              </select>
            </label>
            <fieldset className="flex flex-col gap-1.5"><legend className="mb-1 text-xs font-semibold">{w.pageStyle}</legend>
              <div className="flex gap-1.5">
                {STYLES.map((s) => <button key={s} type="button" {...seg(settings.style === s)} onClick={() => change({ style: s })}>{{ single: w.psSingle, double: w.psDouble, strip: w.psStrip }[s]}</button>)}
              </div>
            </fieldset>
            <fieldset className="flex flex-col gap-1.5"><legend className="mb-1 text-xs font-semibold">{w.fit}</legend>
              <div className="flex gap-1.5">
                {FITS.map((f) => <button key={f} type="button" {...seg(settings.fit === f)} onClick={() => change({ fit: f })}>{f === "width" ? w.fitWidth : w.fitHeight}</button>)}
              </div>
            </fieldset>
            <fieldset className="flex flex-col gap-1.5"><legend className="mb-1 text-xs font-semibold">{w.direction}</legend>
              <div className="flex gap-1.5">
                {(["ltr", "rtl"] as Direction[]).map((d) => <button key={d} type="button" {...seg(settings.dir === d)} onClick={() => change({ dir: d })}>{d === "ltr" ? w.dirLtr : w.dirRtl}</button>)}
              </div>
            </fieldset>
            <button type="button" className="dex-btn justify-start" aria-pressed={settings.hideHeader} onClick={() => change({ hideHeader: !settings.hideHeader })}>
              {settings.hideHeader ? <Eye size={14} /> : <EyeOff size={14} />}{settings.hideHeader ? w.showHeader : w.hideHeader}
            </button>
            <details className="text-xs">
              <summary className="min-h-8 cursor-pointer font-semibold">{w.keyboard}</summary>
              <dl className="mt-2 grid grid-cols-[auto_1fr] items-center gap-x-3 gap-y-1.5 text-muted-foreground">
                {([["← →", w.keyPage], ["[ ]", w.keyChapter], ["M", w.keyMenu], ["H", w.keyHeader], ["S", w.keyStyle], ["F", w.keyFit]] as const).map(([k, d]) => (
                  <div key={k} className="contents"><dt><kbd className="rounded border border-border px-1.5 py-0.5 text-[10px] text-foreground">{k}</kbd></dt><dd>{d}</dd></div>
                ))}
              </dl>
            </details>
          </aside>
        )}
      </div>
    </div>
  );
}
