"use client";
// The player of the title (or of the TV episode): asks the video proxy Workers of the website for the streams
// (CMS -> PROXY -> Cloudflare: the Worker asks the Movie replica finder and signs the links as /proxy?…&sig=…) and
// plays them: hls.js for the .m3u8 playlists, the <video> element for the MP4 files. A server that fails gives the
// next one of the list (servers buttons over the stage).
import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";
import { LogoLoader } from "@/kit/logo-loader";
import { useBuffering } from "@/kit/player-loading";

export type StreamOption = {
  url: string;
  type: "hls" | "mp4";
  server: string;
  quality?: string;
  language?: string;
  subtitles?: { url: string; language: string }[];
};

/** The streams from the proxy Workers of the website: the first Worker that answers. The same as static-api.ts of the anime templates. */
async function loadStreams(workers: string[], path: string): Promise<{ streams: StreamOption[]; note: string }> {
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
        (stream: StreamOption) => stream && typeof stream.url === "string" && (stream.type === "hls" || stream.type === "mp4"),
      ) as StreamOption[];
      if (streams.length) return { streams, note: "" };
      note = data?.trace?.[0]?.note || "no stream";
    } catch (error) {
      note = error instanceof Error ? error.message : String(error);
    }
  }
  return { streams: [], note };
}

type Props = { workers: string[]; path: string; poster: string; t: Words; w: MyWords };

export function WatchPlayer({ workers, path, poster, t, w }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const [streams, setStreams] = useState<StreamOption[]>([]);
  const [chosen, setChosen] = useState(0);
  const [loading, setLoading] = useState(true);
  const [note, setNote] = useState("");
  const workerKey = workers.join(",");

  useEffect(() => {
    let current = true;
    setLoading(true);
    setStreams([]);
    setChosen(0);
    setNote("");
    loadStreams(workers, path).then((found) => {
      if (!current) return;
      setStreams(found.streams);
      setNote(found.note);
      setLoading(false);
    });
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workerKey, path]);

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

  return (
    <div style={{ position: "relative" }}>
      <div className="mag-stage kit-on-media" data-ad-click="video">
        {(loading || (stream && buffering.waiting)) && <LogoLoader size="cover" />}
        {stream ? (
          <video
            ref={video}
            key={stream.url}
            controls={buffering.ready}
            {...buffering.events}
            playsInline
            poster={poster || undefined}
            style={{ width: "100%", height: "100%" }}
            onError={() => {
              // the MP4 files (and browsers without MediaSource): the next server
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
          <p role="status" className="mag-display mag-d3" style={{ color: "#fff" }}>
            {w.noSource}
            {note ? <span className="sr-only"> {note}</span> : null}
            <span className="sr-only"> {t.noVideo}</span>
          </p>
        )}
      </div>
      {streams.length > 1 && (
        <div style={{ position: "absolute", left: 10, bottom: 10, display: "flex", gap: 6, flexWrap: "wrap", maxWidth: "calc(100% - 20px)" }}>
          {streams.map((option, index) => (
            <button
              key={option.url}
              type="button"
              onClick={() => setChosen(index)}
              aria-pressed={index === chosen}
              style={{
                padding: "5px 9px", borderRadius: 6, border: 0, cursor: "pointer", fontSize: 12, fontWeight: 600,
                background: index === chosen ? "#fff" : "rgba(0,0,0,.65)", color: index === chosen ? "#111" : "#fff",
              }}
            >
              {option.server}{option.language ? ` · ${option.language}` : ""}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
