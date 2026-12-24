"use client";
// The reader screen: a thin bar on top and at the bottom, the stage in the middle, a settings dialog, a chapter list dialog.
import Link from "@/components/link";
import { useRouter } from "next/navigation";
import { useCallback, useLayoutEffect, useRef } from "react";
import { ArrowLeft, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, List, Settings, X } from "lucide-react";
import { ReaderStage, type ReaderPage } from "@/components/reader-stage";
import { useSite } from "@/components/site-context";
import { useReaderSettings, type ReaderSettings } from "@/lib/reader-settings";
import { fill, myWords } from "@/lib/words";
import { ShareMenu } from "@/kit/share-menu";

export type ReaderUnit = { id: string; number: string; name: string };
type Props = {
  titleName: string; titlePath: string; reportHref: string; units: ReaderUnit[]; index: number; pages: ReaderPage[]; children?: React.ReactNode;
};

const BACKGROUND = { theme: "var(--kit-bg)", soft: "var(--kit-surface-2)", black: "#000" } as const;
const unitPath = (titlePath: string, unit: ReaderUnit) => `${titlePath}/${encodeURIComponent(unit.id)}`;

function Sheet({ dialogRef, title, closeLabel, children }: { dialogRef: React.RefObject<HTMLDialogElement | null>; title: string; closeLabel: string; children: React.ReactNode }) {
  const label = `sheet-${title.replace(/\W/g, "")}`;
  return (
    <dialog ref={dialogRef} className="sheet" aria-labelledby={label} onClick={(e) => { if (e.target === e.currentTarget) e.currentTarget.close(); }}>
      <div className="flex items-center gap-2 border-b border-border px-4 py-2">
        <h2 id={label} className="me-auto text-base font-bold" dir="auto">{title}</h2>
        <button type="button" className="icon-btn" aria-label={closeLabel} title={closeLabel} onClick={() => dialogRef.current?.close()}><X size={18} aria-hidden="true" /></button>
      </div>
      <div className="p-4">{children}</div>
    </dialog>
  );
}

export function Reader({ titleName, titlePath, reportHref, units, index, pages, children }: Props) {
  const { t, language } = useSite();
  const w = myWords(language);
  const router = useRouter();
  const { settings, change } = useReaderSettings();
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const listDialog = useRef<HTMLDialogElement>(null);
  const last = units.length - 1;
  const go = useCallback((i: number) => { if (i >= 0 && i <= last && i !== index) router.push(unitPath(titlePath, units[i])); }, [index, last, router, titlePath, units]);

  // Arrow keys change the chapter. The side follows the "turning side" setting. Layout effect: the keys work as soon as the
  // reader shows, also right after a change of chapter.
  useLayoutEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey || document.querySelector("dialog[open]")) return;
      const target = e.target as HTMLElement | null;
      if (target?.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      const forward = (e.key === "ArrowRight") === (settings.turning === "ltr");
      e.preventDefault();
      go(index + (forward ? 1 : -1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [go, index, settings.turning]);

  const current = units[index];
  const chapterLabel = fill(w.chapterN, { n: current.number });
  const black = settings.background === "black";

  const step = (target: number, label: string, icon: React.ReactNode) =>
    target < 0 || target > last || target === index ? (
      <span className="icon-btn" aria-disabled="true" aria-label={label}>{icon}</span>
    ) : (
      <Link className="icon-btn" href={unitPath(titlePath, units[target])} aria-label={label} title={label} rel={target > index ? "next" : "prev"}>{icon}</Link>
    );
  const nav = (
    <nav aria-label={w.chapters} dir={settings.turning} className="flex items-center justify-center gap-1">
      {step(0, w.first, <ChevronsLeft size={18} className="rtl:rotate-180" aria-hidden="true" />)}
      {step(index - 1, w.prev, <ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" />)}
      <button type="button" className="btn !min-h-10 !px-3 text-sm tabular-nums" onClick={() => listDialog.current?.showModal()} aria-haspopup="dialog">
        {fill(w.chapterOf, { n: index + 1, m: units.length })}
      </button>
      {step(index + 1, w.next, <ChevronRight size={18} className="rtl:rotate-180" aria-hidden="true" />)}
      {step(last, w.last, <ChevronsRight size={18} className="rtl:rotate-180" aria-hidden="true" />)}
    </nav>
  );

  const choice = <K extends keyof ReaderSettings>(key: K, value: ReaderSettings[K], label: string) => (
    <button type="button" aria-pressed={settings[key] === value} onClick={() => change({ [key]: value } as Partial<ReaderSettings>)}>{label}</button>
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-border bg-card">
        <div className="wrap flex flex-wrap items-center gap-x-2 gap-y-1 py-1.5">
          <Link href={titlePath} className="icon-btn" aria-label={w.allChapters} title={w.allChapters}><ArrowLeft size={18} className="rtl:rotate-180" aria-hidden="true" /></Link>
          <h1 className="min-w-0 flex-1 truncate text-sm font-semibold sm:text-base" title={`${titleName} - ${chapterLabel}`}>
            {titleName} <span className="font-normal text-muted-foreground">· {chapterLabel}</span>
          </h1>
          <ShareMenu t={t} title={`${titleName} - ${chapterLabel}`} className="icon-btn" compact />
          <button type="button" className="icon-btn" aria-label={w.chapterList} title={w.chapterList} aria-haspopup="dialog" onClick={() => listDialog.current?.showModal()}><List size={18} aria-hidden="true" /></button>
          <button type="button" className="icon-btn" aria-label={w.settings} title={w.settings} aria-haspopup="dialog" onClick={() => settingsDialog.current?.showModal()}><Settings size={18} aria-hidden="true" /></button>
          <div className="order-last w-full sm:order-none sm:w-auto">{nav}</div>
        </div>
      </header>

      <div className="flex-1 py-2" style={{ background: BACKGROUND[settings.background] }}>
        <ReaderStage pages={pages} settings={settings} empty={w.noPages} backHref={titlePath} backLabel={w.allChapters} light={black} />
      </div>

      <footer className="border-t border-border bg-card">
        <div className="wrap flex flex-wrap items-center justify-center gap-x-4 gap-y-1 py-1.5">
          {nav}
          <Link href={reportHref} className="link-quiet inline-flex min-h-10 items-center text-sm underline underline-offset-2">{t.report}</Link>
        </div>
      </footer>
      {children}

      <Sheet dialogRef={settingsDialog} title={w.settings} closeLabel={t.close}>
        <div className="space-y-4">
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-1.5 text-sm font-semibold">{w.fit}</legend>
            <div className="joined">{choice("fit", "width", w.fitWidth)}{choice("fit", "height", w.fitHeight)}{choice("fit", "original", w.fitOriginal)}</div>
          </fieldset>
          <label className="block text-sm font-semibold">
            {w.width}: {settings.width}%
            <input type="range" min={40} max={100} step={5} value={settings.width} disabled={settings.fit === "original"}
              onChange={(e) => change({ width: Number(e.target.value) })} className="mt-1.5 block w-full accent-[var(--brand)]" />
          </label>
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-1.5 text-sm font-semibold">{w.turning}</legend>
            <div className="joined">{choice("turning", "ltr", w.ltr)}{choice("turning", "rtl", w.rtl)}</div>
          </fieldset>
          <fieldset className="m-0 border-0 p-0">
            <legend className="mb-1.5 text-sm font-semibold">{w.background}</legend>
            <div className="joined">{choice("background", "theme", w.bgTheme)}{choice("background", "soft", w.bgSoft)}{choice("background", "black", w.bgBlack)}</div>
          </fieldset>
          <p className="text-sm text-muted-foreground">{w.keysHint}</p>
        </div>
      </Sheet>

      <Sheet dialogRef={listDialog} title={w.chapterList} closeLabel={t.close}>
        <ul className="tiles">
          {units.map((u, i) => (
            <li key={u.id} className="min-w-0">
              <Link href={unitPath(titlePath, u)} className="tile" aria-current={i === index ? "true" : undefined} title={u.name || fill(w.chapterN, { n: u.number })}
                aria-label={fill(w.chapterN, { n: u.number })} onClick={() => listDialog.current?.close()}>{u.number}</Link>
            </li>
          ))}
        </ul>
      </Sheet>
    </div>
  );
}
