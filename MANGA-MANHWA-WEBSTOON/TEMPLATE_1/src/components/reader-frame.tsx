"use client";
// The reader frame: a slim dark bar that hides when you scroll down, the episode drawer, the reading settings,
// and the centered column for the pictures.
import { useEffect, useRef, useState } from "react";
import Link from "@/components/link";
import { ArrowLeft, ChevronLeft, ChevronRight, List, SlidersHorizontal, X } from "lucide-react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";
import { ShareMenu } from "@/kit/share-menu";

export type EpisodeLink = { href: string; label: string; current: boolean };
type Width = "narrow" | "wide" | "full";
const WIDTHS: Record<Width, string> = { narrow: "600px", wide: "800px", full: "100%" };
const KEY = "reader:width";

export function ReaderFrame({ titleName, titleHref, number, prev, next, episodes, children }: {
  titleName: string; titleHref: string; number: string; prev: string | null; next: string | null; episodes: EpisodeLink[]; children: React.ReactNode;
}) {
  const { t, language } = useSite();
  const w = myWords(language);
  const [hidden, setHidden] = useState(false);
  const [settings, setSettings] = useState(false);
  const [width, setWidth] = useState<Width>("wide");
  const drawer = useRef<HTMLDialogElement>(null);
  const bar = useRef<HTMLElement>(null);

  useEffect(() => {
    // The slim bar replaces the header and the footer of the website (see globals.css).
    document.body.dataset.reader = "";
    return () => { delete document.body.dataset.reader; };
  }, []);
  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved === "narrow" || saved === "wide" || saved === "full") setWidth(saved);
    } catch { /* no storage */ }
  }, []);
  useEffect(() => {
    let last = scrollY;
    const onScroll = () => {
      const now = scrollY;
      if (Math.abs(now - last) > 8) {
        setHidden(now > last && now > 120 && !bar.current?.contains(document.activeElement));
        last = now;
      }
      if (now < 60) setHidden(false);
    };
    addEventListener("scroll", onScroll, { passive: true });
    return () => removeEventListener("scroll", onScroll);
  }, []);
  useEffect(() => {
    if (!settings) return;
    const close = (e: KeyboardEvent) => { if (e.key === "Escape") setSettings(false); };
    addEventListener("keydown", close);
    return () => removeEventListener("keydown", close);
  }, [settings]);
  useEffect(() => {
    drawer.current?.querySelector<HTMLElement>("[aria-current]")?.scrollIntoView({ block: "center" });
  });

  function choose(next: Width) {
    setWidth(next);
    try { localStorage.setItem(KEY, next); } catch { /* no storage */ }
  }
  const icon = "inline-grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/15 focus-visible:outline-2 focus-visible:outline-white aria-disabled:opacity-35";
  const nav = (to: string | null, label: string, children: React.ReactNode) =>
    to ? <Link href={to} aria-label={label} title={label} data-ad-click="episode" className={icon}>{children}</Link>
      : <span role="link" aria-disabled="true" aria-label={label} className={icon}>{children}</span>;
  return (
    <div className="pt-12">
      <header ref={bar} className={`kit-on-media fixed inset-x-0 top-0 z-30 bg-black/90 backdrop-blur transition-transform duration-200 motion-reduce:transition-none ${hidden ? "-translate-y-full" : ""}`}>
        <div className="mx-auto flex h-12 w-full max-w-[1200px] items-center gap-1 px-2">
          <Link href={titleHref} aria-label={w.backToSeries} title={w.backToSeries} className={icon}><ArrowLeft size={20} className="rtl:rotate-180" aria-hidden="true" /></Link>
          <div className="min-w-0 flex-1 px-1 text-center leading-tight">
            <p className="truncate text-sm font-extrabold" title={titleName}>{titleName}</p>
            <p className="truncate text-xs opacity-75">{w.episodeN.replace("{n}", number)}</p>
          </div>
          {nav(prev, w.prevEpisode, <ChevronLeft size={22} className="rtl:rotate-180" aria-hidden="true" />)}
          {nav(next, w.nextEpisode, <ChevronRight size={22} className="rtl:rotate-180" aria-hidden="true" />)}
          <ShareMenu t={t} title={`${titleName} - ${w.episodeN.replace("{n}", number)}`} className={icon} compact />
          <button type="button" className={icon} aria-label={w.allEpisodes} title={w.allEpisodes} onClick={() => drawer.current?.showModal()}><List size={20} aria-hidden="true" /></button>
          <div className="relative">
            <button type="button" className={icon} aria-label={w.readerSettings} title={w.readerSettings} aria-expanded={settings} aria-controls="reader-settings" onClick={() => setSettings((s) => !s)}>
              <SlidersHorizontal size={20} aria-hidden="true" />
            </button>
            {settings && (
              <div id="reader-settings" role="group" aria-label={w.readerSettings} className="absolute end-0 top-full mt-2 w-56 rounded-2xl border border-white/15 bg-black p-2">
                {(["narrow", "wide", "full"] as Width[]).map((k) => (
                  <button key={k} type="button" aria-pressed={width === k} onClick={() => choose(k)}
                    className={`flex h-11 w-full items-center justify-between rounded-xl px-3 text-sm font-bold hover:bg-white/10 ${width === k ? "bg-white/15" : ""}`}>
                    {k === "narrow" ? w.widthNarrow : k === "wide" ? w.widthWide : w.widthFull}<span className="opacity-60">{WIDTHS[k] === "100%" ? "100%" : WIDTHS[k]}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </header>

      <dialog ref={drawer} aria-label={w.episodeList} onClick={(e) => { if (e.target === drawer.current) drawer.current.close(); }}
        className="m-0 ms-auto h-dvh max-h-none w-[min(24rem,100vw)] max-w-none border-s border-border bg-background p-0 text-foreground backdrop:bg-black/60">
        <div className="sticky top-0 flex h-14 items-center justify-between border-b border-border bg-background px-4">
          <h2 className="text-base font-black">{w.episodeList}</h2>
          <button type="button" onClick={() => drawer.current?.close()} aria-label={t.close} className="inline-grid size-11 place-items-center rounded-full hover:bg-secondary"><X size={20} aria-hidden="true" /></button>
        </div>
        <ul className="p-2">
          {episodes.map((e) => (
            <li key={e.href}>
              <Link href={e.href} data-ad-click="episode" aria-current={e.current ? "page" : undefined} onClick={() => drawer.current?.close()}
                className={`flex min-h-11 items-center rounded-xl px-3 text-sm font-bold hover:bg-secondary ${e.current ? "bg-secondary" : ""}`}>
                <span className="line-clamp-1" dir="auto">{e.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </dialog>

      <div className="mx-auto w-full" style={{ maxWidth: WIDTHS[width] }}>{children}</div>
    </div>
  );
}
