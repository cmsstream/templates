"use client";
import Hls from "hls.js";
import { ArrowLeft, Flag, List, Maximize2, Minimize2, SkipForward, X } from "lucide-react";
import Link from "@/components/link";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { LogoLoader } from "@/kit/logo-loader";
import { useBuffering } from "@/kit/player-loading";

/** A stream from the video proxy Workers of the website (CMS -> PROXY -> Cloudflare: signed /proxy?…&sig=… links). */
export type Source = {
  url: string;
  type: "hls" | "mp4";
  server: string;
  quality?: string;
  language?: string;
  subtitles?: { url: string; language: string }[];
};

/** The streams from the proxy Workers: the first Worker that answers (the same as static-api.ts of the anime templates). */
async function loadStreams(workers: string[], path: string): Promise<{ streams: Source[]; note: string }> {
  const list = workers.map((url) => url.replace(/\/+$/, "")).filter(Boolean);
  if (!list.length) return { streams: [], note: "no video source: select a Cloudflare account and the Movie replica API link, then publish" };
  let note = "";
  for (const worker of list) {
    try {
      const answer = await fetch(`${worker}${path}`, { signal: AbortSignal.timeout(30_000), cache: "no-store" });
      if (!answer.ok) {
        note = `HTTP ${answer.status}`;
        continue;
      }
      const data = await answer.json();
      const streams = (Array.isArray(data?.streams) ? data.streams : []).filter(
        (stream: Source) => stream && typeof stream.url === "string" && (stream.type === "hls" || stream.type === "mp4"),
      ) as Source[];
      if (streams.length) return { streams, note: "" };
      note = data?.trace?.[0]?.note || "no stream";
    } catch (error) {
      note = error instanceof Error ? error.message : String(error);
    }
  }
  return { streams: [], note };
}

type Props = {
  workers: string[]; streamPath: string; title: string; subtitle: string; backHref: string; reportHref: string;
  next: { href: string; label: string } | null;
  panel: React.ReactNode | null; // the episode list (series)
};

/** The player screen: a black stage, a back arrow and the title on top, a bar at the bottom with episodes, next episode, full screen. */
export function PlayerStage({ workers, streamPath, title, subtitle, backHref, reportHref, next, panel }: Props) {
  const { t, m } = useSite();
  const stage = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const [panelOpen, setPanelOpen] = useState(false);
  const [full, setFull] = useState(false);
  const [streams, setStreams] = useState<Source[]>([]);
  const [chosen, setChosen] = useState(0);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const workerKey = workers.join(",");

  // The streams of this title / episode: the proxy Worker of the website asks the Movie replica finder.
  useEffect(() => {
    let current = true;
    setLoading(true);
    setStreams([]);
    setChosen(0);
    setNote("");
    loadStreams(workers, streamPath).then((found) => {
      if (!current) return;
      setStreams(found.streams);
      setNote(found.note);
      setLoading(false);
    });
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workerKey, streamPath]);

  // hls.js for the .m3u8 playlists, the <video> element for the MP4 files. A server that fails gives the next one.
  const stream = streams[chosen];
  const buffering = useBuffering(stream?.url);
  useEffect(() => {
    const element = video.current;
    if (!element || !stream) return;
    let hls: Hls | null = null;
    const nextServer = () => {
      if (chosen + 1 < streams.length) setChosen(chosen + 1);
      else {
        setNote("playback error");
        buffering.stop();
      }
    };
    if (stream.type === "hls" && Hls.isSupported()) {
      hls = new Hls({ enableWorker: true });
      hls.loadSource(stream.url);
      hls.attachMedia(element);
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        hls?.destroy();
        hls = null;
        nextServer();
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
        {(loading || (stream && buffering.waiting)) && <LogoLoader size="cover" />}
        {stream ? (
          <video
            ref={video}
            key={stream.url}
            className="size-full bg-black"
            controls={buffering.ready}
            {...buffering.events}
            playsInline
            autoPlay
            onError={() => {
              if (stream.type !== "hls" || !Hls.isSupported()) {
                if (chosen + 1 < streams.length) setChosen(chosen + 1);
                else {
                  setNote("playback error");
                  buffering.stop();
                }
              }
            }}
          >
            {(stream.subtitles ?? []).map((subtitle) => (
              <track key={subtitle.url} kind="subtitles" src={subtitle.url} label={subtitle.language || "Subtitles"} srcLang="en" />
            ))}
          </video>
        ) : !loading && (
          <p role="status" className="max-w-md text-center text-base opacity-80 md:text-lg" title={note || undefined}>
            {m.noSource}
            {note ? <span className="sr-only"> {note}</span> : null}
          </p>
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
        {streams.length > 1 && streams.map((option, index) => (
          <button
            key={option.url}
            type="button"
            onClick={() => setChosen(index)}
            aria-pressed={index === chosen}
            className={bar}
            style={{ background: index === chosen ? "rgba(255,255,255,.22)" : undefined }}
          >
            {option.server}{option.language ? ` · ${option.language}` : ""}
          </button>
        ))}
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
