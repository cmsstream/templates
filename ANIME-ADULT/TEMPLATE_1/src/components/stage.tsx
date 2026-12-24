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
import { EMBED_ALLOW } from "@/kit/watch-source";
import { useAdultSource } from "@/lib/adult-source";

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
  const source = useAdultSource({ workers, path, ready, language });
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
    // ready: a stream that came during the video ad loads when the ad is done (the <video> element is there then).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [stream?.url, ready]);

  useEffect(() => { setStartedFor(""); }, [path]);

  // Uncensored / censored: the version comes from each stream (server name and version field).
  const [versionFilter, setVersionFilter] = useState<"all" | "uncensored" | "censored">("all");
  const [versionTouched, setVersionTouched] = useState(false);
  const knownVersions = useMemo(() => {
    const set = new Set<"uncensored" | "censored">();
    for (const choice of choices) {
      if (choice.version === "uncensored" || choice.version === "censored") set.add(choice.version);
    }
    return set;
  }, [choices]);
  const hasBothVersions = knownVersions.has("uncensored") && knownVersions.has("censored");
  const versioned = useMemo(() => {
    const entries = choices.map((choice, index) => ({ choice, index }));
    if (versionFilter === "all") return entries;
    const matching = entries.filter(({ choice }) => choice.version === versionFilter);
    if (!matching.length) return entries;
    const matchingKeys = new Set(matching.map(({ choice }) => choice.key));
    const unknown = entries.filter(({ choice }) => !choice.version && !matchingKeys.has(choice.key));
    return [...matching, ...unknown];
  }, [choices, versionFilter]);
  const chosenRef = useRef(chosen);
  chosenRef.current = chosen;
  useEffect(() => {
    if (!path) return;
    setVersionFilter("all");
    setVersionTouched(false);
  }, [path]);
  useEffect(() => {
    if (versionTouched) return;
    const next = knownVersions.has("uncensored") ? "uncensored" : knownVersions.has("censored") ? "censored" : "all";
    if (versionFilter !== next) setVersionFilter(next);
  }, [knownVersions, versionTouched, versionFilter]);
  useEffect(() => {
    if (!versioned.length) return;
    if (versionFilter === "all") {
      if (!versioned.some((entry) => entry.index === chosenRef.current)) choose(versioned[0].index);
      return;
    }
    const current = choices[chosenRef.current];
    if (current?.version === versionFilter) return; // already on a stream of the chosen version
    const matching = versioned.filter((entry) => entry.choice.version === versionFilter);
    if (matching.length) choose(matching[0].index);
    else if (!versioned.some((entry) => entry.index === chosenRef.current)) choose(versioned[0].index);
  }, [versionFilter, choices, versioned, choose]);

  const menuChoices = useMemo(
    () => versioned.map(({ choice }) => ({
      key: choice.key,
      server: choice.server,
      language: choice.language,
      country: choice.country || (choice.kind === "stream" ? "JP" : ""),
    })),
    [versioned],
  );
  const menuValue = Math.max(0, versioned.findIndex((entry) => entry.index === chosen));
  const versionButton = (value: "all" | "uncensored" | "censored", label: string) => (
    <button
      type="button" aria-pressed={versionFilter === value}
      onClick={() => { setVersionTouched(true); setVersionFilter(value); }}
      className={`min-h-8 rounded-md px-2.5 transition-colors ${versionFilter === value ? "bg-white/20 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
    >
      {label}
    </button>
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
      {(menuChoices.length > 0 || knownVersions.size > 0) && (
        <div className="flex flex-wrap items-center gap-2">
          {menuChoices.length > 0 && (
            <SourceMenu
              choices={menuChoices} value={menuValue} label={t.server} placement="down"
              onChange={(visibleIndex) => {
                const target = versioned[visibleIndex];
                if (target) choose(target.index);
              }}
            />
          )}
          {knownVersions.size > 0 && (
            <div
              role="group" aria-label={t.language}
              className="inline-flex items-center gap-0.5 rounded-lg border border-white/15 bg-black/75 p-1 text-xs font-semibold text-white shadow-lg backdrop-blur"
            >
              {hasBothVersions && versionButton("all", t.typeAll)}
              {knownVersions.has("uncensored") && versionButton("uncensored", t.uncensored)}
              {knownVersions.has("censored") && versionButton("censored", t.censored)}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
