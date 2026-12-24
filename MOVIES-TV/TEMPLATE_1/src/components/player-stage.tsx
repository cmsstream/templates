"use client";
import Hls from "hls.js";
import { ArrowLeft, Flag, List, Maximize2, Minimize2, SkipForward, X } from "lucide-react";
import Link from "@/components/link";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { AdPlace } from "@/kit/ads";
import { LogoLoader } from "@/kit/logo-loader";
import { EmbedFrame, useBuffering } from "@/kit/player-loading";
import { PreRoll } from "@/kit/pre-roll";
import { SourceMenu } from "@/kit/source-menu";
import { EMBED_ALLOW, useWatchSource } from "@/kit/watch-source";
import { ShareMenu } from "@/kit/share-menu";

type Props = {
  workers: string[]; streamPath: string; poster?: string; title: string; subtitle: string; backHref: string; reportHref: string;
  next: { href: string; label: string } | null;
  panel: React.ReactNode | null; // the episode list (series)
};

/** The player screen: a black stage, a back arrow and the title on top, a bar at the bottom with episodes, next episode,
 *  full screen. The embeds come first (third-party iframe players from the video proxy Worker), then our direct streams
 *  (signed /proxy links: hls.js / <video>), asked with direct=1 only when no embed works. A video ad (video_start) plays
 *  before the player; without one the player shows at once. The stage fills the screen; the ads "Below the player" come
 *  under it, when the visitor scrolls (without ads there is nothing to scroll). */
export function PlayerStage({ workers, streamPath, poster = "", title, subtitle, backHref, reportHref, next, panel }: Props) {
  const { t, m, ads, language } = useSite();
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [startedFor, setStartedFor] = useState("");
  const source = useWatchSource({ workers, path: streamPath, ready: startedFor === streamPath, language });
  const { choices, current, chosen, choose, loading, note } = source;
  const stream = current?.kind === "stream" ? current.stream : undefined;
  const buffering = useBuffering(stream?.url);
  const currentKey = current?.key ?? "";

  // hls.js for the .m3u8 playlists, the <video> element for the MP4 files. A server that fails gives the next one.
  useEffect(() => {
    const element = video.current;
    if (!element || !stream) return;
    let hls: Hls | null = null;
    if (stream.type === "hls" && Hls.isSupported()) {
      hls = new Hls({ enableWorker: true });
      hls.loadSource(stream.url);
      hls.attachMedia(element);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        hls?.destroy();
        hls = null;
        source.fail(currentKey);
      });
    } else {
      element.src = stream.url;
    }
    return () => {
      hls?.destroy();
      element.removeAttribute("src");
      element.load();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stream?.url]);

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
    <>
    <div ref={stage} className="kit-on-media relative flex h-dvh flex-col overflow-hidden bg-black">
      <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-2 bg-gradient-to-b from-black/80 to-transparent p-3 md:p-5">
        <Link href={backHref} aria-label={m.back} title={m.back} className="grid size-11 shrink-0 place-items-center rounded-full hover:bg-white/15 focus-visible:outline-3 focus-visible:outline-white">
          <ArrowLeft className="size-6 rtl:rotate-180" aria-hidden="true" />
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-base font-bold md:text-xl" title={title} dir="auto">{title}</h1>
          {subtitle && <p className="truncate text-xs opacity-80 md:text-sm" title={subtitle}>{subtitle}</p>}
        </div>
      </div>

      <div className="relative flex flex-1 items-center justify-center p-6">
        <PreRoll ads={ads} poster={poster} label={t.watch} t={t} className="absolute! inset-0 flex items-center justify-center overflow-hidden p-6" onReady={() => setStartedFor(streamPath)}>
          {loading && !current && <LogoLoader size="cover" />}
          {current?.kind === "embed" && (
            <EmbedFrame
              key={current.key}
              src={current.embed.url}
              title={`${t.watch}: ${current.server}`}
              allow={EMBED_ALLOW}
              allowFullScreen
              referrerPolicy="origin"
              onLoad={() => source.markEmbed(current.key)}
              className="size-full border-0 bg-black"
            />
          )}
          {current?.kind === "stream" && (
            <>
              {buffering.waiting && <LogoLoader size="cover" />}
              <video
                ref={video}
                key={current.stream.url}
                className="size-full bg-black"
                controls={buffering.ready}
                {...buffering.events}
                playsInline
                autoPlay
                poster={poster || undefined}
                onError={() => {
                  if (current.stream.type !== "hls" || !Hls.isSupported()) source.fail(current.key);
                }}
              >
                {(current.stream.subtitles ?? []).map((subtitle) => (
                  <track key={subtitle.url} kind="subtitles" src={subtitle.url} label={subtitle.language || "Subtitles"} srcLang="en" />
                ))}
              </video>
            </>
          )}
          {!loading && !current && (
            <p role="status" className="max-w-md text-center text-base opacity-80 md:text-lg" title={note || undefined}>
              {m.noSource}
              {note ? <span className="sr-only"> {note}</span> : null}
            </p>
          )}
        </PreRoll>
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
        <SourceMenu choices={choices} value={chosen} onChange={choose} label={t.server} placement="up" />
        <span className="ms-auto flex items-center gap-1">
          <ShareMenu t={t} title={subtitle ? `${title} - ${subtitle}` : title} className={bar} compact />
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
    <div className="kit-on-media flow-root bg-black px-3 text-white">
      <AdPlace label={t.ad} ads={ads} place="player" />
    </div>
    </>
  );
}
