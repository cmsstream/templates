"use client";
// The player of the title (or of the TV episode): the embeds first (third-party iframe players given by the video
// proxy Worker: the video never passes through the Worker), then the direct streams of our finder (signed /proxy links:
// hls.js for the .m3u8 playlists, the <video> element for the MP4 files) — asked with direct=1 only when no embed works.
// A video ad (video_start) plays before, if the CMS has one; the servers buttons switch at any time.
import Hls from "hls.js";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { LogoLoader } from "@/kit/logo-loader";
import { EmbedFrame, useBuffering } from "@/kit/player-loading";
import { PreRoll } from "@/kit/pre-roll";
import { EMBED_ALLOW, useWatchSource } from "@/kit/watch-source";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";

type Props = { workers: string[]; path: string; poster: string; t: Words; w: MyWords };

export function WatchPlayer({ workers, path, poster, t, w }: Props) {
  const { ads } = useSite();
  const video = useRef<HTMLVideoElement>(null);
  const [startedFor, setStartedFor] = useState("");
  const source = useWatchSource({ workers, path, ready: startedFor === path });
  const { choices, current, chosen, choose, loading, note } = source;
  const stream = current?.kind === "stream" ? current.stream : undefined;
  const buffering = useBuffering(stream?.url);
  const currentKey = current?.key ?? "";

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

  return (
    <div style={{ position: "relative" }}>
      <PreRoll ads={ads} poster={poster} label={t.watch} t={t} className="mag-stage kit-on-media" onReady={() => setStartedFor(path)}>
        <div className="mag-stage kit-on-media" data-ad-click="video" style={{ position: "relative" }}>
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
              style={{ width: "100%", height: "100%", border: 0 }}
            />
          )}
          {current?.kind === "stream" && (
            <>
              {buffering.waiting && <LogoLoader size="cover" />}
              <video
                ref={video}
                key={current.stream.url}
                controls={buffering.ready}
                {...buffering.events}
                playsInline
                poster={poster || undefined}
                style={{ width: "100%", height: "100%" }}
                onError={() => {
                  // the MP4 files (and browsers without MediaSource): the next server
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
            <p role="status" className="mag-display mag-d3" style={{ color: "#fff" }}>
              {w.noSource}
              {note ? <span className="sr-only"> {note}</span> : null}
              <span className="sr-only"> {t.noVideo}</span>
            </p>
          )}
          {choices.length > 1 && (
            <div style={{ position: "absolute", left: 10, bottom: 10, zIndex: 2, display: "flex", gap: 6, flexWrap: "wrap", maxWidth: "calc(100% - 20px)" }}>
              {choices.map((option, index) => (
                <button
                  key={option.key}
                  type="button"
                  onClick={() => choose(index)}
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
      </PreRoll>
    </div>
  );
}
