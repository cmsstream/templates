"use client";
import { ArrowLeft, Flag, List, Maximize2, Minimize2, SkipForward, X } from "lucide-react";
import Link from "@/components/link";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";

/** A video file or stream. Empty today: a later task fills it. */
export type Source = { url: string; type: string; label: string };

type Props = {
  sources: Source[]; title: string; subtitle: string; backHref: string; reportHref: string;
  next: { href: string; label: string } | null;
  panel: React.ReactNode | null; // the episode list (series)
};

/** The player screen: a black stage, a back arrow and the title on top, a bar at the bottom with episodes, next episode, full screen. */
export function PlayerStage({ sources, title, subtitle, backHref, reportHref, next, panel }: Props) {
  const { t, m } = useSite();
  const stage = useRef<HTMLDivElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [full, setFull] = useState(false);

  useEffect(() => {
    const change = () => setFull(document.fullscreenElement === stage.current);
    document.addEventListener("fullscreenchange", change);
    return () => document.removeEventListener("fullscreenchange", change);
  }, []);
  useEffect(() => {
    if (!panelOpen) return;
    const close = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setPanelOpen(false);
      toggle.current?.focus();
    };
    window.addEventListener("keydown", close);
    return () => window.removeEventListener("keydown", close);
  }, [panelOpen]);

  const bar = "inline-flex min-h-11 items-center gap-2 rounded-[calc(var(--kit-radius)*0.5)] px-3 text-sm font-semibold hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-offset-[-2px] focus-visible:outline-white";
  return (
    <div ref={stage} className="kit-on-media fixed inset-0 z-50 flex flex-col overflow-hidden bg-black">
      <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-2 bg-gradient-to-b from-black/80 to-transparent p-3 md:p-5">
        <Link href={backHref} aria-label={m.back} title={m.back} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-white">
          <ArrowLeft className="size-6 rtl:rotate-180" aria-hidden="true" />
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold md:text-xl" title={title} dir="auto">{title}</h1>
          {subtitle && <p className="truncate text-xs opacity-80 md:text-sm" title={subtitle}>{subtitle}</p>}
        </div>
      </div>

      <div className="grid flex-1 place-items-center p-6">
        {sources.length ? (
          <video className="size-full bg-black" controls playsInline autoPlay>
            {sources.map((s) => <source key={s.url} src={s.url} type={s.type} />)}
          </video>
        ) : (
          <p role="status" className="max-w-md text-center text-base opacity-80 md:text-lg">{m.noSource}</p>
        )}
      </div>

      <div className="relative z-10 flex flex-wrap items-center gap-1 bg-gradient-to-t from-black/85 to-transparent px-3 pb-3 pt-8 md:px-5 md:pb-5">
        {panel && (
          <button ref={toggle} type="button" aria-expanded={panelOpen} aria-controls="player-panel" onClick={() => setPanelOpen((v) => !v)} className={bar}>
            <List className="size-5" aria-hidden="true" />{m.episodesPanel}
          </button>
        )}
        {next && (
          <Link href={next.href} prefetch={false} className={bar}>
            <SkipForward className="size-5 rtl:rotate-180" aria-hidden="true" />
            <span>{m.nextEpisode}<span className="sr-only">: {next.label}</span></span>
          </Link>
        )}
        <span className="ms-auto flex items-center gap-1">
          <Link href={reportHref} prefetch={false} className={bar} aria-label={t.report} title={t.report}><Flag className="size-5" aria-hidden="true" /></Link>
          <button type="button" aria-label={m.fullscreen} title={m.fullscreen} className={bar}
            onClick={() => (document.fullscreenElement ? document.exitFullscreen() : stage.current?.requestFullscreen?.())}>
            {full ? <Minimize2 className="size-5" aria-hidden="true" /> : <Maximize2 className="size-5" aria-hidden="true" />}
          </button>
        </span>
      </div>

      {panel && panelOpen && (
        <aside id="player-panel" aria-label={m.episodesPanel} className="absolute inset-y-0 end-0 z-20 flex w-[min(26rem,100%)] flex-col bg-black/92 text-white shadow-2xl backdrop-blur">
          <div className="flex items-center justify-end p-2">
            <button type="button" onClick={() => { setPanelOpen(false); toggle.current?.focus(); }} aria-label={t.close} className="grid size-11 place-items-center rounded-full hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-white">
              <X className="size-5" aria-hidden="true" />
            </button>
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-6">{panel}</div>
        </aside>
      )}
    </div>
  );
}
