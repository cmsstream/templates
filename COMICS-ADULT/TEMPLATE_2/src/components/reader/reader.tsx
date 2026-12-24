"use client";
// The full-screen reader: bars that show and hide with a tap in the middle, a settings panel, a pages overview and a keyboard help.
// It has no source of pictures yet: `pages` is empty and the stage says so. Nothing here is a fake page.
import { ArrowLeft, ChevronLeft, ChevronRight, Grid3x3, Keyboard, Maximize, Minimize, Settings, SkipBack, SkipForward, X } from "lucide-react";
import Link from "@/components/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { fill } from "@/lib/params";
import type { MyWords } from "@/lib/words";
import { BACKGROUNDS, DIRECTIONS, LAYOUTS, SCALES, useReaderSettings, type ReaderSettings } from "./settings";
import { Stage } from "./stage";
import { ShareMenu } from "@/kit/share-menu";

export type ReaderProps = {
  w: MyWords; series: string; label: string; backHref: string; reportHref: string;
  prevHref: string | null; nextHref: string | null; pages: string[];
};

type Group<K extends keyof ReaderSettings> = { key: K; title: string; values: readonly ReaderSettings[K][]; names: Record<string, string> };

export function Reader({ w, series, label, backHref, reportHref, prevHref, nextHref, pages }: ReaderProps) {
  const router = useRouter();
  const { t, language } = useSite();
  const uiDir = language === "ar" ? "rtl" : "ltr";
  const { settings, change } = useReaderSettings();
  const [bars, setBars] = useState(true);
  const [index, setIndex] = useState(0);
  const [full, setFull] = useState(false);
  const settingsDialog = useRef<HTMLDialogElement>(null);
  const thumbsDialog = useRef<HTMLDialogElement>(null);
  const helpDialog = useRef<HTMLDialogElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const rtl = settings.direction === "rtl";
  const step = settings.layout === "double" ? 2 : 1;
  const last = Math.max(0, pages.length - 1);

  const go = useCallback((to: number) => setIndex(Math.min(last, Math.max(0, to))), [last]);
  const move = useCallback((delta: number) => {
    if (settings.layout === "continuous") stage.current?.scrollBy({ top: delta * (stage.current.clientHeight * 0.9), behavior: "smooth" });
    else setIndex((i) => Math.min(last, Math.max(0, i + delta * step)));
  }, [settings.layout, step, last]);

  const fullscreen = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen().catch(() => undefined);
    else document.documentElement.requestFullscreen?.().catch(() => undefined);
  }, []);

  useEffect(() => {
    const onFull = () => setFull(!!document.fullscreenElement);
    document.addEventListener("fullscreenchange", onFull);
    return () => document.removeEventListener("fullscreenchange", onFull);
  }, []);

  useEffect(() => {
    const keys = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement;
      if (document.querySelector("dialog[open]") || /^(INPUT|SELECT|TEXTAREA)$/.test(target.tagName) || event.ctrlKey || event.metaKey || event.altKey) return;
      const forward = rtl ? "ArrowLeft" : "ArrowRight", backward = rtl ? "ArrowRight" : "ArrowLeft";
      if (event.key === forward || event.key === "PageDown" || (event.key === " " && !event.shiftKey)) { event.preventDefault(); move(1); }
      else if (event.key === backward || event.key === "PageUp" || (event.key === " " && event.shiftKey)) { event.preventDefault(); move(-1); }
      else if (event.key === "Home") go(0);
      else if (event.key === "End") go(last);
      else if (event.key === "m") setBars((b) => !b);
      else if (event.key === "s") settingsDialog.current?.showModal();
      else if (event.key === "t") thumbsDialog.current?.showModal();
      else if (event.key === "?" || event.key === "h") helpDialog.current?.showModal();
      else if (event.key === "f") fullscreen();
      else if (event.key === "Escape") router.push(backHref);
    };
    document.addEventListener("keydown", keys);
    return () => document.removeEventListener("keydown", keys);
  }, [rtl, move, go, last, fullscreen, router, backHref]);

  // A tap in the middle shows or hides the bars; a tap on a side turns the page.
  function tap(event: React.MouseEvent<HTMLDivElement>) {
    if ((event.target as HTMLElement).closest("a, button")) return;
    const box = event.currentTarget.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width;
    if (pages.length && settings.layout !== "continuous" && (x < 0.28 || x > 0.72)) move((x > 0.5) !== rtl ? 1 : -1);
    else setBars((b) => !b);
  }

  const groups: [Group<"layout">, Group<"scale">, Group<"direction">, Group<"background">] = [
    { key: "layout", title: w.pageLayout, values: LAYOUTS, names: { single: w.layoutSingle, double: w.layoutDouble, continuous: w.layoutContinuous } },
    { key: "scale", title: w.scaleType, values: SCALES, names: { width: w.scaleWidth, height: w.scaleHeight, screen: w.scaleScreen, original: w.scaleOriginal } },
    { key: "direction", title: w.direction, values: DIRECTIONS, names: { ltr: w.dirLtr, rtl: w.dirRtl } },
    { key: "background", title: w.background, values: BACKGROUNDS, names: { theme: w.bgTheme, black: w.bgBlack, gray: w.bgGray, white: w.bgWhite } },
  ];
  const shortcuts: [string, string][] = [
    [rtl ? "← / →" : "→ / ←", `${w.keyNext} / ${w.keyPrevious}`], ["Space / Shift+Space", `${w.keyNext} / ${w.keyPrevious}`], ["Home / End", `${w.keyFirst} / ${w.keyLast}`],
    ["M", w.keyBars], ["S", w.keySettings], ["T", w.keyThumbs], ["F", w.keyFullscreen], ["?", w.keyHelp], ["Esc", w.keyClose],
  ];
  const dialogs = (ref: React.RefObject<HTMLDialogElement | null>, title: string, body: React.ReactNode, side = false) => (
    <dialog ref={ref} dir={uiDir} className={side ? "lb-dialog lb-dialog-side" : "lb-dialog"} aria-label={title}
      onClick={(event) => { if (event.target === event.currentTarget) ref.current?.close(); }}>
      <div className="lb-dialog-card">
        <header className="lb-sheet-head">
          <h2 dir="auto">{title}</h2>
          <button type="button" className="lb-ib" onClick={() => ref.current?.close()} aria-label={t.close}><X size={18} aria-hidden="true" /></button>
        </header>
        <div className="lb-sheet-body">{body}</div>
      </div>
    </dialog>
  );

  return (
    <div className="lb-reader" data-bars={bars} data-bg={settings.background} data-dir={settings.direction} dir="ltr" aria-label={series}>
      <div ref={stage} className="lb-stage" onClick={tap}>
        <Stage pages={pages} index={index} settings={settings} w={w} backHref={backHref} reportHref={reportHref} />
      </div>

      <header className="lb-rbar lb-rbar-top kit-on-media">
        <Link href={backHref} className="lb-ib" aria-label={w.backToIssue} title={w.backToIssue}><ArrowLeft size={20} aria-hidden="true" className="rtl:rotate-180" /></Link>
        <h1 className="lb-rtitle" dir="auto" title={`${series} ${label}`}><span>{series}</span> <small dir="auto">{label}</small></h1>
        <ShareMenu t={t} title={`${series} ${label}`} className="lb-ib" compact />
        <button type="button" className="lb-ib" onClick={() => thumbsDialog.current?.showModal()} aria-label={w.thumbnails} title={w.thumbnails}><Grid3x3 size={20} aria-hidden="true" /></button>
        <button type="button" className="lb-ib" onClick={() => settingsDialog.current?.showModal()} aria-label={w.settings} title={w.settings}><Settings size={20} aria-hidden="true" /></button>
        <button type="button" className="lb-ib lb-hide-small" onClick={() => helpDialog.current?.showModal()} aria-label={w.keyboardHelp} title={w.keyboardHelp}><Keyboard size={20} aria-hidden="true" /></button>
        <button type="button" className="lb-ib" onClick={fullscreen} aria-label={w.fullscreen} title={w.fullscreen} aria-pressed={full}>
          {full ? <Minimize size={20} aria-hidden="true" /> : <Maximize size={20} aria-hidden="true" />}
        </button>
      </header>

      <footer className="lb-rbar lb-rbar-bottom kit-on-media">
        {prevHref ? <Link href={prevHref} className="lb-ib" aria-label={w.previousIssue} title={w.previousIssue}><SkipBack size={20} aria-hidden="true" className="rtl:rotate-180" /></Link>
          : <span className="lb-ib" aria-disabled="true"><SkipBack size={20} aria-hidden="true" className="rtl:rotate-180" /></span>}
        <button type="button" className="lb-ib" onClick={() => move(rtl ? 1 : -1)} disabled={pages.length === 0} aria-label={t.previousShort}><ChevronLeft size={20} aria-hidden="true" /></button>
        <input
          type="range" min={1} max={Math.max(1, pages.length)} value={Math.min(index + 1, Math.max(1, pages.length))} disabled={pages.length === 0}
          onChange={(event) => go(Number(event.target.value) - 1)} aria-label={w.page} className="lb-range lb-progress" dir={rtl ? "rtl" : "ltr"}
        />
        <button type="button" className="lb-ib" onClick={() => move(rtl ? -1 : 1)} disabled={pages.length === 0} aria-label={t.nextShort}><ChevronRight size={20} aria-hidden="true" /></button>
        <span className="lb-count" aria-live="polite">{pages.length ? fill(w.pageCounter, { n: index + 1, m: pages.length }) : ""}</span>
        {nextHref ? <Link href={nextHref} className="lb-ib" aria-label={w.nextIssue} title={w.nextIssue}><SkipForward size={20} aria-hidden="true" className="rtl:rotate-180" /></Link>
          : <span className="lb-ib" aria-disabled="true"><SkipForward size={20} aria-hidden="true" className="rtl:rotate-180" /></span>}
      </footer>

      {dialogs(settingsDialog, w.settings, groups.map((group) => (
        <fieldset key={group.key} className="lb-fieldset">
          <legend dir="auto">{group.title}</legend>
          {(group.values as readonly string[]).map((value) => (
            <label key={value} className="lb-radio">
              <input type="radio" name={group.key} value={value} checked={settings[group.key] === value}
                onChange={() => change(group.key, value as never)} />
              {group.names[value]}
            </label>
          ))}
        </fieldset>
      )), true)}
      {dialogs(thumbsDialog, w.thumbnails, pages.length === 0 ? <p className="lb-muted">{w.noThumbs}</p> : (
        <ul className="lb-thumbs">
          {pages.map((src, n) => (
            <li key={src + n}>
              <button type="button" className="lb-thumb" aria-current={n === index ? "true" : undefined} onClick={() => { go(n); thumbsDialog.current?.close(); }}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" width={120} height={180} loading="lazy" /><span>{n + 1}</span>
              </button>
            </li>
          ))}
        </ul>
      ))}
      {dialogs(helpDialog, w.keyboardHelp, (
        <dl className="lb-facts">{shortcuts.map(([key, text]) => <div key={key} className="lb-fact"><dt><kbd>{key}</kbd></dt><dd dir="auto">{text}</dd></div>)}</dl>
      ))}
    </div>
  );
}
