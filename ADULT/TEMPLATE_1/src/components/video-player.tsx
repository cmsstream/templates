"use client";
// The player of the video page: the HLS streams of the porn_worker, with hls.js or with the browser itself (iPhone). It takes the first
// stream that this browser can play. `children` shows when none can.
import { useCallback, useEffect, useRef, useState } from "react";
import type { Stream } from "@/catalog/porn";

const TYPES: Record<Stream["codec"], string> = {
  av1: 'video/mp4; codecs="av01.0.08M.08"', hevc: 'video/mp4; codecs="hvc1.1.6.L120.90"', h264: 'video/mp4; codecs="avc1.640028"',
};

function HlsVideo({ streams, poster, label, onFail }: { streams: Stream[]; poster: string; label: string; onFail: () => void }) {
  const box = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const video = box.current;
    if (!video) return;
    let stopped = false;
    let stop = () => {};
    const fail = () => { if (!stopped) onFail(); };
    import("hls.js").then(({ default: Hls }) => {
      if (stopped) return;
      const mse = Hls.isSupported();
      const plays = (s: Stream) => mse ? Hls.getMediaSource()!.isTypeSupported(TYPES[s.codec]) : video.canPlayType(TYPES[s.codec]) !== "";
      const stream = streams.find(plays);
      if (!stream || (!mse && !video.canPlayType("application/vnd.apple.mpegurl"))) return fail();
      if (!mse) {
        video.src = stream.url;
        video.addEventListener("error", fail);
        stop = () => { video.removeEventListener("error", fail); video.removeAttribute("src"); video.load(); };
        return;
      }
      // Nothing of the video loads before the visitor presses play.
      const hls = new Hls({ autoStartLoad: false, capLevelToPlayerSize: true });
      const start = () => hls.startLoad();
      let repaired = false;
      hls.on(Hls.Events.ERROR, (_event, data) => {
        if (!data.fatal) return;
        if (data.type === Hls.ErrorTypes.MEDIA_ERROR && !repaired) { repaired = true; hls.recoverMediaError(); } else fail();
      });
      video.addEventListener("play", start, { once: true });
      hls.loadSource(stream.url);
      hls.attachMedia(video);
      stop = () => { video.removeEventListener("play", start); hls.destroy(); };
    }, fail);
    return () => { stopped = true; stop(); };
  }, [streams, onFail]);
  return <video ref={box} controls playsInline preload="none" poster={poster || undefined} aria-label={label} className="size-full bg-black" />;
}

export function VideoPlayer({ streams, poster, label, children }: { streams: Stream[]; poster: string; label: string; children: React.ReactNode }) {
  const [failed, setFailed] = useState<Stream[] | null>(null); // the streams that did not play: new ones get a new try
  const onFail = useCallback(() => setFailed(streams), [streams]);
  if (!streams.length || failed === streams) return children;
  return <HlsVideo streams={streams} poster={poster} label={label} onFail={onFail} />;
}
