"use client";
// The player of one episode (both builds): the video ad (PreRoll), then the direct streams of the video proxy Worker
// (CMS -> PROXY -> Cloudflare -> provider /anime-adult/{anilistId}/{episode}?direct=1). The streams are signed /proxy
// links: HLS through hls.js, MP4 through the <video> element. One "Server" button with the flags opens the list.
import Hls from "hls.js";
import { VideoOff } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { LogoLoader } from "@/kit/logo-loader";
import { EmbedFrame, useBuffering } from "@/kit/player-loading";
import { PreRoll } from "@/kit/pre-roll";
import { SourceMenu } from "@/kit/source-menu";
import { EMBED_ALLOW, useWatchSource } from "@/kit/watch-source";

type Props = {
  catalogId: string; // AniList id of the title
  episode: string; // episode number (the unit number)
  poster: string;
  caption: string;
  reportHref: string;
};

/** The player stage: no episode number = the title has no playable episode (the stage says so). */
export function Stage({ catalogId, episode, poster, caption, reportHref }: Props) {
  const { t, ads, language, site } = useSite();
  const workers = site?.proxy_workers ?? [];
  const valid = /^\d+$/.test(catalogId) && /^\d+$/.test(episode) && Number(episode) > 0;
  const path = valid ? `/watch/anime-adult/${catalogId}/${Number(episode)}` : "";
  const [startedFor, setStartedFor] = useState("");
  const ready = !!path && startedFor === path;
  const source = useWatchSource({ workers, path, ready, language });
  const { choices, current, chosen, choose, loading, note } = source;
  const stream = current?.kind === "stream" ? current.stream : undefined;
  const buffering = useBuffering(stream?.url);
  const video = useRef<HTMLVideoElement>(null);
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

  useEffect(() => { setStartedFor(""); }, [path]);

  const servers = useMemo(
    () => choices.map((choice) => ({
      key: choice.key,
      server: choice.server,
      language: choice.language,
      country: choice.country || (choice.kind === "stream" ? "JP" : ""),
    })),
    [choices],
  );

  if (!path) {
    return (
      <div data-ad-click="video" className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
        {poster && <img src={poster} alt="" width={1280} height={720} className="absolute inset-0 size-full scale-110 object-cover opacity-30 blur-md" />}
        <div className="kit-on-media absolute inset-0 grid place-items-center p-6 text-center">
          <div className="flex max-w-md flex-col items-center gap-3">
            <VideoOff size={44} aria-hidden="true" className="opacity-80" />
            <p className="text-sm font-semibold opacity-80">{caption}</p>
            <p role="status" className="text-lg font-bold">{t.noVideo}</p>
            <a href={reportHref} className="text-sm underline">{t.report}</a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-2">
      <div data-ad-click="video" className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black">
        <PreRoll
          key={path} ads={ads} poster={poster} label={`${t.watch} ${caption}`} t={t} className="h-full w-full"
          onReady={() => setStartedFor(path)}
        >
          {loading && !current && <LogoLoader size="cover" />}
          {current?.kind === "embed" && (
            <EmbedFrame
              key={current.key} src={current.embed.url} title={`${t.watch}: ${current.server}`} allow={EMBED_ALLOW}
              allowFullScreen referrerPolicy="origin" onLoad={() => source.markEmbed(current.key)}
              className="absolute inset-0 size-full border-0 bg-black"
            />
          )}
          {current?.kind === "stream" && (
            <>
              {buffering.waiting && <LogoLoader size="cover" />}
              <video
                ref={video} key={current.stream.url} className="size-full bg-black" controls={buffering.ready}
                {...buffering.events} playsInline autoPlay poster={poster || undefined}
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
            <div className="kit-on-media absolute inset-0 grid place-items-center p-6 text-center">
              <div className="flex max-w-md flex-col items-center gap-3">
                <VideoOff size={44} aria-hidden="true" className="opacity-80" />
                <p className="text-sm font-semibold opacity-80">{caption}</p>
                <p role="status" className="text-lg font-bold" title={note || undefined}>{t.noVideo}</p>
                <a href={reportHref} className="text-sm underline">{t.report}</a>
              </div>
            </div>
          )}
        </PreRoll>
      </div>
      {servers.length > 0 && (
        <div className="flex flex-wrap items-center gap-2">
          <SourceMenu
            choices={servers} value={Math.min(chosen, servers.length - 1)} onChange={choose} label={t.server} placement="down"
          />
        </div>
      )}
    </div>
  );
}
