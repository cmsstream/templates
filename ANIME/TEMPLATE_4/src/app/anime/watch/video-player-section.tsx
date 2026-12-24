"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { AlertCircle, Captions, ExternalLink, Languages, Mic } from "lucide-react";

import { useAnimeStore } from "@/store/anime-store";
import { useGetEpisodeData } from "@/query/get-episode-data";
import { useGetAllEpisodes } from "@/query/get-all-episodes";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { useSite } from "@/components/site-context";
import { AdPlace } from "@/kit/ads";
import { LogoLoader } from "@/kit/logo-loader";
import { EmbedFrame } from "@/kit/player-loading";
import { PreRoll } from "@/kit/pre-roll";
import { SourceMenu } from "@/kit/source-menu";
import { EMBED_ALLOW, EMBED_TIMEOUT_MS, useEmbedFailure, useEmbedTurn } from "@/kit/watch-source";
import { ShareMenu } from "@/kit/share-menu";

const frame =
  "kit-on-media relative w-full aspect-video max-h-[calc(100vh-150px)] bg-black overflow-hidden rounded-xl border border-border"; // always black: white text (kit rule)
const loadingFrame = <div className={frame}><LogoLoader size="cover" /></div>;

const KitsuneReplicaPlayer = dynamic(() => import("@/components/kitsune-replica-player"), { ssr: false, loading: () => loadingFrame });

/** The player of one episode: the embeds first (third-party players), the direct streams of the finder when none works.
 *  The video ad (video_start) plays before the player; without one the player shows at once. */
const VideoPlayerSection = () => {
  const { ads, t, language: siteLanguage } = useSite();
  const searchParams = useSearchParams();
  const animeIdParam = searchParams.get("anime") || "";
  const epParam = searchParams.get("ep");
  const episodeIdParam = searchParams.get("episode") || "";
  const { selectedEpisode, setSelectedEpisode, anime } = useAnimeStore();

  const { data: allEpisodesData, isLoading: isLoadingEpisodes } = useGetAllEpisodes(animeIdParam);
  const targetEpByNumber =
    epParam && allEpisodesData?.episodes ? allEpisodesData.episodes.find((e) => e.number === Number(epParam)) : null;
  const activeEpisodeId =
    selectedEpisode || targetEpByNumber?.episodeId || episodeIdParam || allEpisodesData?.episodes?.[0]?.episodeId || "";

  useEffect(() => {
    if (targetEpByNumber?.episodeId && selectedEpisode !== targetEpByNumber.episodeId) {
      setSelectedEpisode(targetEpByNumber.episodeId);
    }
    // only when the address changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [targetEpByNumber?.episodeId]);

  const [language, setLanguage] = useState("");
  const [audio, setAudio] = useState<"sub" | "dub">("sub");
  const [server, setServer] = useState(0);
  const [autoSkip, setAutoSkip] = useState(true);
  const [needDirectFor, setNeedDirectFor] = useState("");
  const [failed, setFailed] = useState<string[]>([]);
  const [embedReady, setEmbedReady] = useState("");
  const [busyFor, setBusyFor] = useState("");
  const [attempt, setAttempt] = useState(0);
  const [startedFor, setStartedFor] = useState("");
  const [preferredFor, setPreferredFor] = useState("");

  useEffect(() => {
    setLanguage(localStorage.getItem("preferredLanguage") || "");
    if (localStorage.getItem("preferredAudio") === "dub") setAudio("dub");
    const storedSkip = localStorage.getItem("autoSkip");
    if (storedSkip !== null) setAutoSkip(storedSkip === "true");
  }, []);
  useEffect(() => {
    setServer(0);
    setFailed([]);
    setEmbedReady("");
    setAttempt(0);
  }, [activeEpisodeId, audio]);

  // The episode IDs of the list are "watch/cms/{id}/sub/{n}": the switch asks the same episode in the chosen audio.
  const watchId = activeEpisodeId.replace(/\/(sub|dub)\//, `/${audio}/`);
  const needDirect = !!watchId && needDirectFor === watchId;
  // Embed-first: the first answer has the embeds (no extraction); direct=1 asks the finder and the signed streams.
  const initial = useGetEpisodeData(watchId, language);
  const direct = useGetEpisodeData(watchId, language, needDirect, true);
  const episodeData = direct.data ?? initial.data;
  const isLoadingData = initial.isLoading;
  const busy = !!watchId && busyFor === watchId; // the embed was refused: it can play later
  const isError = initial.isError || (direct.isError && !busy);
  const currentEpNumber =
    allEpisodesData?.episodes?.find((e) => e.episodeId === activeEpisodeId)?.number || Number(epParam) || 1;

  // The servers: the embeds first, then the videos of our finder (asked only when no embed works).
  const choices = useMemo(() => {
    const embeds = episodeData?.embeds ?? [];
    const sources = episodeData?.sources ?? [];
    return [
      ...embeds.map((embed, i) => ({
        kind: "embed" as const, key: `embed:${embed.url}`, server: embed.server || `${t.server} ${i + 1}`,
        language: embed.language || "", country: embed.country || "", url: embed.url,
      })),
      ...sources.map((source, i) => ({
        kind: "video" as const, key: `stream:${source.url}`, server: source.server || `${t.server} ${i + 1}`,
        language: source.language || "", country: "", index: i,
      })),
    ];
  }, [episodeData, t.server]);
  const chosen = choices[server] ?? choices[0];
  const active = chosen && !failed.includes(chosen.key) ? chosen : undefined;

  // The server of the language of the website first (fr, ar, de, ...), else the first of the list.
  useEffect(() => {
    if (!episodeData || preferredFor === watchId) return;
    const wanted = siteLanguage.toLowerCase();
    const preferred = wanted
      ? (episodeData.embeds ?? []).findIndex((embed) => (embed.language || "").toLowerCase() === wanted)
      : -1;
    if (preferred > 0) setServer(preferred);
    setPreferredFor(watchId);
  }, [episodeData, preferredFor, siteLanguage, watchId]);

  const fail = useCallback((key: string) => {
    if (!key) return;
    setFailed((old) => (old.includes(key) ? old : [...old, key]));
  }, []);

  // A failed server (or a list that changed): the next one; when none is left, ask the direct streams.
  useEffect(() => {
    if (!episodeData) return;
    if (!choices.length) {
      if (watchId && !needDirect) setNeedDirectFor(watchId);
      return;
    }
    if (active) return;
    const next = choices.findIndex((choice) => !failed.includes(choice.key));
    if (next >= 0) setServer(next);
    else if (watchId && !needDirect) setNeedDirectFor(watchId);
  }, [episodeData, choices, active, failed, needDirect, watchId]);

  // An embed that does not even load in EMBED_TIMEOUT_MS is dead: the next server. Only once the player is shown
  // (no timer while the Play gate or the video ad is on screen: the iframe is not mounted yet).
  // A browser opens one embed in 20 seconds (useEmbedTurn): before its turn, the loading logo.
  const embedUrl = startedFor === watchId && active?.kind === "embed" ? active.url : "";
  const embedShown = useEmbedTurn(embedUrl, attempt);
  useEffect(() => {
    if (!embedShown || !active || active.kind !== "embed" || embedReady === active.key) return;
    const timer = setTimeout(() => fail(active.key), EMBED_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [embedShown, active, embedReady, fail]);
  // An embed that loads but has no video ("No stream found"): the next server, then the direct streams.
  const embedCovered = useEmbedFailure(embedShown ? embedUrl : "", (refused) => {
    if (refused) setBusyFor(watchId);
    fail(active?.key ?? "");
  });

  const languages = useMemo(
    () =>
      [...new Set([...(episodeData?.sources ?? []), ...(episodeData?.embeds ?? [])].map((s) => s.language || ""))].filter(Boolean),
    [episodeData],
  );
  const serverList = choices.map((s, i) => ({ serverId: i + 1, serverName: s.server }));

  // Every server failed and the direct streams are answered: nothing is left to load.
  const nothingLeft = needDirect && !direct.isLoading && choices.every((choice) => failed.includes(choice.key));
  /** The embeds again (they were refused), in 20 seconds. The direct streams that failed stay out. */
  const retry = useCallback(() => {
    setAttempt((old) => old + 1);
    setFailed((old) => old.filter((key) => !key.startsWith("embed:")));
    setEmbedReady("");
    setServer(0);
  }, []);
  const retriesAlone = nothingLeft && busy && attempt === 0; // the first time without a click: the visitor sees the logo
  useEffect(() => { if (retriesAlone) retry(); }, [retriesAlone, retry]);

  function chooseAudio(value: "sub" | "dub") {
    setAudio(value);
    localStorage.setItem("preferredAudio", value);
  }

  function chooseLanguage(value: string) {
    setLanguage(value);
    localStorage.setItem("preferredLanguage", value);
  }

  if (!activeEpisodeId || isLoadingEpisodes || isLoadingData) {
    return loadingFrame; // the episode list or the servers of the episode load
  }

  const nextAiring = allEpisodesData?.nextAiringEpisode;
  const days = nextAiring ? Math.floor(nextAiring.timeUntilAiring / 86400) : 0;
  const hours = nextAiring ? Math.floor((nextAiring.timeUntilAiring % 86400) / 3600) : 0;
  const poster = anime?.anime?.info?.poster || "";
  const title = anime?.anime?.info?.name || t.watch;
  const waiting = needDirect && direct.isLoading;

  let screen: React.ReactNode;
  if (!episodeData || isError || (!chosen && !waiting)) {
    screen = (
      <div className={`${frame} grid place-items-center p-6 text-center`}>
        <div className="flex flex-col items-center gap-3 max-w-md">
          <AlertCircle className="h-8 w-8 text-[var(--brand)]" aria-hidden />
          <p className="font-semibold">{t.noVideo}</p>
          {episodeData?.links.map((link) => (
            <a key={link.url} href={link.url} target="_blank" rel="noopener" className="kit-button gap-2">
              {t.openService} <ExternalLink className="h-4 w-4" aria-hidden />
            </a>
          ))}
          <Link href={episodeData?.cmsId ? `/report?title=${episodeData.cmsId}` : "/report"} className="text-sm underline text-white/75">{t.report}</Link>
        </div>
      </div>
    );
  } else {
    // The stage stays mounted in PreRoll (the ad plays once, not again while the direct streams load).
    let content: React.ReactNode;
    if (active?.kind === "embed" && embedShown) {
      content = (
        <div className={`${frame} relative w-full h-full`} data-ad-click="video">
          <EmbedFrame key={active.key} src={active.url} title={title} allow={EMBED_ALLOW} allowFullScreen
            referrerPolicy="origin" onLoad={() => setEmbedReady(active.key)} className="absolute inset-0 size-full border-0" />
          {embedCovered && <div className="absolute inset-0 bg-black"><LogoLoader size="cover" /></div>}
        </div>
      );
    } else if (active?.kind === "video" && episodeData.sources[active.index]) {
      const first = episodeData.sources[active.index];
      const info = { ...episodeData, sources: [first, ...episodeData.sources.filter((s) => s !== first)] };
      content = (
        <div className="relative w-full" data-ad-click="video">
          <KitsuneReplicaPlayer
            key={`${watchId}-${first.url}`}
            episodeInfo={info}
            serversData={{
              episodeId: activeEpisodeId, episodeNo: String(currentEpNumber),
              sub: audio === "sub" ? serverList : [], dub: audio === "dub" ? serverList : [], raw: [],
            }}
            animeInfo={{
              id: String(animeIdParam || anime?.anime?.info?.id || "0"),
              title: anime?.anime?.info?.name || "Anime",
              image: anime?.anime?.info?.poster || "",
            }}
            subOrDub={audio}
            autoSkip={autoSkip}
            onError={() => fail(active.key)}
          />
        </div>
      );
    } else if (nothingLeft && !retriesAlone) {
      content = (
        <div className={`${frame} grid place-items-center p-3 text-center sm:p-6`}>
          <div className="flex flex-col items-center gap-2 max-w-md sm:gap-3">
            <AlertCircle className={`h-8 w-8 text-[var(--brand)] ${busy ? "hidden sm:block" : ""}`} aria-hidden />
            <p role="status" className="text-sm font-semibold sm:text-base">{busy ? t.busy : t.noVideo}</p>
            {busy && <button type="button" onClick={retry} className="kit-button">{t.retry}</button>}
            <Link href={episodeData.cmsId ? `/report?title=${episodeData.cmsId}` : "/report"} className="text-sm underline text-white/75">{t.report}</Link>
          </div>
        </div>
      );
    } else {
      content = <div className={frame}><LogoLoader size="cover" /></div>;
    }
    screen = <PreRoll ads={ads} poster={poster} label={t.watch} t={t} className={`${frame} relative`} onReady={() => setStartedFor(watchId)}>{content}</PreRoll>;
  }

  return (
    <div className="flex flex-col gap-3 w-full">
      {screen}
      {episodeData?.test && <p className="text-xs text-muted-foreground">{t.testVideo}</p>}
      <AdPlace label={t.ad} ads={ads} place="player" />

      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 w-full p-5 bg-card border border-border rounded-xl">
        <div className="flex flex-col gap-3 w-full md:w-auto">
          <div role="group" aria-label={`${t.langSub} / ${t.langDub}`} className="flex flex-wrap items-center gap-2.5">
            {audio === "sub"
              ? <Captions className="text-[var(--brand)] h-4 w-4 shrink-0" aria-hidden />
              : <Mic className="text-[var(--brand)] h-4 w-4 shrink-0" aria-hidden />}
            {(["sub", "dub"] as const).map((value) => (
              <Button key={value} size="sm" aria-pressed={value === audio} onClick={() => chooseAudio(value)}
                className={`font-bold text-xs px-3 ${value === audio ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-secondary/80 text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
                {value === "sub" ? t.langSub : t.langDub}
              </Button>
            ))}
          </div>
          {choices.length > 0 && (
            <div className="flex flex-wrap items-center gap-2.5">
              <SourceMenu
                choices={choices} value={Math.min(server, choices.length - 1)} label={t.server} placement="down"
                onChange={(index) => {
                  const target = choices[index];
                  if (target) setFailed((old) => old.filter((key) => key !== target.key));
                  setServer(index);
                }}
              />
            </div>
          )}
          {languages.length > 1 && (
            <div className="flex flex-wrap items-center gap-2.5">
              <Languages className="text-[var(--brand)] h-4 w-4 shrink-0" aria-label={t.language} />
              {["", ...languages].map((code) => (
                <Button key={code || "all"} size="sm" aria-pressed={code === language} onClick={() => chooseLanguage(code)}
                  className={`uppercase font-bold text-xs px-3 ${code === language ? "bg-[var(--brand)] text-[var(--brand-ink)]" : "bg-secondary/80 text-muted-foreground hover:bg-secondary"}`}>
                  {code || t.auto}
                </Button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4 shrink-0">
          {chosen?.kind === "video" && (
            <label className="flex flex-row items-center gap-2 text-sm shrink-0">
              <Switch checked={autoSkip} id="auto-skip"
                onCheckedChange={(value) => { setAutoSkip(value); localStorage.setItem("autoSkip", JSON.stringify(value)); }} />
              {t.autoSkip}
            </label>
          )}
          <ShareMenu t={t} title={`${title} - ${t.episode} ${currentEpNumber}`}
            className="inline-flex min-h-11 items-center rounded-lg bg-secondary/80 px-4 text-sm font-bold hover:bg-secondary focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--brand)]" />
        </div>
      </div>

      {nextAiring && nextAiring.timeUntilAiring > 0 && (
        <Alert className="border-border bg-card text-foreground rounded-xl">
          <AlertCircle className="h-4 w-4 text-[var(--brand)]" />
          <AlertTitle className="font-bold">{t.episodeAiring.replace("{n}", String(nextAiring.episode))}</AlertTitle>
          <AlertDescription className="text-xs text-muted-foreground mt-1">
            {t.airsIn.replace("{time}", `${days > 0 ? `${days}d ` : ""}${hours}h`)}
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
};

export default VideoPlayerSection;
