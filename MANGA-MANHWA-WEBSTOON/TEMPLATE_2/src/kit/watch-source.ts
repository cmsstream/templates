"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// Embed-first watching: the video proxy Worker answers the embeds of the title at once (third-party iframe players:
// the video never passes through the Worker or the VPS). The direct streams of our finder (signed /proxy links) are
// asked only with direct=1, when no embed works. An embed that does not even load in EMBED_TIMEOUT_MS is dead: the
// next server. The templates handle the playback itself (hls.js) and render the choices with their own styles.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type VideoVersion = "uncensored" | "censored" | "";
export type StreamOption = {
  url: string;
  type: "hls" | "mp4";
  server: string;
  quality?: string;
  language?: string;
  /** Uncensored / censored version of the stream; "" = the source does not say. */
  version?: VideoVersion;
  subtitles?: { url: string; language: string }[];
};
export type EmbedOption = { url: string; server: string; language?: string; country?: string };
export type WatchChoice =
  | { kind: "embed"; key: string; server: string; language: string; country: string; version: VideoVersion; embed: EmbedOption }
  | { kind: "stream"; key: string; server: string; language: string; country: string; version: VideoVersion; stream: StreamOption };

/** The attributes of a third-party embed iframe. No `sandbox`: the embed players refuse a sandboxed frame ("Sandbox
 *  detected"); like the public streaming sites, the frame gets allow (autoplay, fullscreen...) and referrerPolicy=origin. */
export const EMBED_ALLOW = "autoplay; fullscreen; encrypted-media; picture-in-picture";
export const EMBED_TIMEOUT_MS = 10_000;
/** A player that started (after its own Play button) and does not play in this time has no stream. */
export const EMBED_SILENT_MS = 15_000;
/** A player that starts this many times without EMBED_PLAYED_S seconds of video is in a loop: its video server refuses. */
export const EMBED_MAX_STARTS = 4;
export const EMBED_PLAYED_S = 5;
/** One browser (all its tabs) opens EMBED_OPENS embeds in EMBED_WINDOW_MS: AniSrc refuses the videos of a connection that
 *  opens several at once. The next ones wait for their turn behind the loading logo. */
export const EMBED_OPENS = 1;
export const EMBED_WINDOW_MS = 20_000;

type Turn = { key: string; at: number };
const TURNS = "embedTurns";

function readTurns(now: number): Turn[] {
  try {
    const list: unknown = JSON.parse(localStorage.getItem(TURNS) || "[]");
    return (Array.isArray(list) ? (list as Turn[]) : []).filter((turn) => typeof turn?.key === "string"
      && turn.at > now - EMBED_WINDOW_MS && turn.at < now + EMBED_WINDOW_MS * 50); // the clock of the computer can change
  } catch {
    return [];
  }
}

function writeTurns(list: Turn[]) {
  try { localStorage.setItem(TURNS, JSON.stringify(list)); } catch { /* no storage: no limit */ }
}

/** The time when this embed can open. The same embed again in its window (a reload of the page) keeps its turn.
 *  later: it was refused, wait at least one window. */
export function takeTurn(key: string, later = false, now = Date.now()): number {
  const list = readTurns(now);
  const mine = list.find((turn) => turn.key === key);
  if (mine) return mine.at;
  const before = list[list.length - EMBED_OPENS];
  const at = Math.max(later ? now + EMBED_WINDOW_MS : now, before ? before.at + EMBED_WINDOW_MS : 0);
  writeTurns([...list, { key, at }].sort((a, b) => a.at - b.at));
  return at;
}

/** The visitor left before the turn: the next episode takes it. */
export function releaseTurn(key: string, now = Date.now()) {
  const list = readTurns(now);
  if (list.some((turn) => turn.key === key && turn.at > now)) writeTurns(list.filter((turn) => turn.key !== key));
}

/** true when the embed can be on the screen (its turn came). url: "" = no embed. attempt: 1, 2... = again after a refusal. */
export function useEmbedTurn(url: string, attempt = 0): boolean {
  const key = url && `${url}#${attempt}`;
  const [open, setOpen] = useState("");
  useEffect(() => {
    if (!key) return;
    let live = true;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const take = () => {
      if (live) timer = setTimeout(() => setOpen(key), Math.max(0, takeTurn(key, attempt > 0) - Date.now()));
    };
    const release = () => releaseTurn(key);
    // The lock: two tabs that open at the same moment do not take the same turn.
    if (navigator.locks) void navigator.locks.request(TURNS, take);
    else take();
    window.addEventListener("pagehide", release);
    return () => {
      live = false;
      clearTimeout(timer);
      window.removeEventListener("pagehide", release);
      release();
    };
  }, [key, attempt]);
  return !!key && open === key;
}

/** The messages of an embed that loads but has no video (its page answers 200, so onLoad is not enough). AniSrc sends:
 *  MEDIA_NOT_FOUND = no such title. Its last player starts with PLAYER_UI then PLAYER_LOADER, and sends PLAYER_EVENT when
 *  it plays; its "No stream found" screen sends nothing. Before PLAYER_UI the embed waits for the visitor (no timer).
 *  When its video servers refuse (seen: several videos started from one connection, or a change between sub and dub), its
 *  last player loads itself again, without end after a first picture. Each start sends PLAYER_LOADER: EMBED_MAX_STARTS
 *  starts without progress = failed, with busy = true (the same video can play later). onCover(true) from the second start:
 *  the owner shows the loading logo over it; onCover(false) when it really plays, or when a captcha needs the visitor.
 *  An embed that sends none of these messages is never failed here. */
export function embedWatcher(onFail: (busy: boolean) => void, silentMs = EMBED_SILENT_MS,
  onCover: (covered: boolean) => void = () => {}) {
  let started = false;
  let starts = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const stop = () => { clearTimeout(timer); timer = undefined; };
  const wait = () => { stop(); timer = setTimeout(() => onFail(false), silentMs); };
  return {
    stop,
    message(data: unknown) {
      const { type, on, data: info } = (data && typeof data === "object" ? data : {}) as
        { type?: unknown; on?: unknown; data?: { player_progress?: unknown } | null };
      if (type === "MEDIA_NOT_FOUND") { stop(); onFail(false); }
      else if (type === "PLAYER_UI") started = true;
      else if (type === "PLAYER_LOADER") {
        if (!started) return;
        starts += 1;
        if (starts > 1) onCover(true);
        if (starts >= EMBED_MAX_STARTS) { stop(); onFail(true); } else wait();
      }
      else if (type === "PLAYER_EVENT") {
        stop();
        if (Number(info?.player_progress) >= EMBED_PLAYED_S) { starts = 0; onCover(false); }
      }
      else if (type === "VS_EXPIRED") { stop(); started = false; starts = 0; onCover(false); } // the embed loads again, with its Play button
      else if (type === "CST_KEYS" && on) { onCover(false); if (timer) wait(); } // a captcha is on the screen: the visitor needs time
    },
  };
}

/** Calls onFail when the embed on the screen says or shows that it has no video. url: "" = no embed on the screen.
 *  Returns true while the embed starts again and again: show the loading logo over it. */
export function useEmbedFailure(url: string, onFail: (busy: boolean) => void): boolean {
  const [coveredUrl, setCoveredUrl] = useState("");
  const failRef = useRef(onFail);
  useEffect(() => { failRef.current = onFail; });
  useEffect(() => {
    if (!url) return;
    const { origin } = new URL(url);
    const watcher = embedWatcher((busy) => failRef.current(busy), EMBED_SILENT_MS, (covered) => setCoveredUrl(covered ? url : ""));
    const listen = (event: MessageEvent) => { if (event.origin === origin) watcher.message(event.data); };
    window.addEventListener("message", listen);
    return () => { window.removeEventListener("message", listen); watcher.stop(); setCoveredUrl(""); };
  }, [url]);
  return !!url && coveredUrl === url;
}

type RawAnswer = { embeds?: unknown; streams?: unknown; trace?: { note?: unknown }[] };

const cleanEmbeds = (data: RawAnswer): EmbedOption[] => {
  const list = Array.isArray(data.embeds) ? data.embeds : [];
  const seen = new Set<string>();
  const found: EmbedOption[] = [];
  for (const item of list) {
    const embed = item as Partial<EmbedOption> | null;
    if (!embed || typeof embed.url !== "string" || !embed.url.startsWith("https://") || seen.has(embed.url)) continue;
    seen.add(embed.url);
    found.push({
      url: embed.url,
      server: typeof embed.server === "string" && embed.server ? embed.server : "Video",
      language: typeof embed.language === "string" ? embed.language.toLowerCase() : "",
      country: typeof embed.country === "string" ? embed.country.toUpperCase() : "",
    });
  }
  return found;
};

const cleanStreams = (data: RawAnswer): StreamOption[] => {
  const list = Array.isArray(data.streams) ? data.streams : [];
  const found: StreamOption[] = [];
  for (const item of list) {
    const stream = item as Partial<StreamOption> | null;
    if (!stream || typeof stream.url !== "string" || (stream.type !== "hls" && stream.type !== "mp4")) continue;
    const version = stream.version === "uncensored" || stream.version === "censored" ? stream.version : "";
    found.push({
      ...stream,
      url: stream.url,
      type: stream.type,
      server: typeof stream.server === "string" && stream.server ? stream.server : "Video",
      version,
    });
  }
  return found;
};

/** The streams or the embeds from the first proxy Worker of the list that has some (or the last answers + the note). */
async function askWorkers(workers: string[], path: string): Promise<{ embeds: EmbedOption[]; streams: StreamOption[]; note: string }> {
  const list = workers.map((url) => url.replace(/\/+$/, "")).filter(Boolean);
  if (!list.length) {
    return { embeds: [], streams: [], note: "no video source: select a Cloudflare account and the API link, then publish" };
  }
  let note = "";
  let last = { embeds: [] as EmbedOption[], streams: [] as StreamOption[] };
  for (const worker of list) {
    try {
      const answer = await fetch(`${worker}${path}`, { signal: AbortSignal.timeout(30_000), cache: "no-store" });
      if (!answer.ok) {
        note = `HTTP ${answer.status}`;
        continue;
      }
      const data = (await answer.json()) as RawAnswer;
      const embeds = cleanEmbeds(data);
      const streams = cleanStreams(data);
      last = { embeds, streams };
      if (embeds.length || streams.length) return { embeds, streams, note: "" };
      note = typeof data?.trace?.[0]?.note === "string" ? data.trace[0].note : "no video";
    } catch (error) {
      note = error instanceof Error ? error.message : String(error);
    }
  }
  return { ...last, note };
}

/** The same path with direct=1: the Worker asks the finder and signs the streams as /proxy links. */
export function withDirect(path: string): string {
  return `${path}${path.includes("?") ? "&" : "?"}direct=1`;
}

/** The choices of a title or an episode: embeds first, then the direct streams (loaded only when no embed works).
 *  ready: the Play gate / video ad is past and the iframe is really shown (the 10 s timer of a dead embed starts then).
 *  language: the language of the website (fr, ar, de, ...): an embed of that language is chosen first. */
export function useWatchSource({ workers, path, ready = true, language = "" }: {
  workers: string[]; path: string; ready?: boolean; language?: string;
}) {
  const siteLanguage = language.toLowerCase();
  const workerKey = workers.join(",");
  const [embeds, setEmbeds] = useState<EmbedOption[]>([]);
  const [streams, setStreams] = useState<StreamOption[]>([]);
  const [failed, setFailed] = useState<string[]>([]);
  const [chosen, setChosen] = useState(0);
  const [loading, setLoading] = useState(true);
  const [directAsked, setDirectAsked] = useState(false);
  const [directLoading, setDirectLoading] = useState(false);
  const [embedReady, setEmbedReady] = useState("");
  const [note, setNote] = useState("");
  const directRef = useRef(false);

  // Phase 1: the embeds (no extraction at the provider: instant).
  useEffect(() => {
    let current = true;
    setEmbeds([]);
    setStreams([]);
    setFailed([]);
    setChosen(0);
    setLoading(true);
    setDirectAsked(false);
    setDirectLoading(false);
    setEmbedReady("");
    setNote("");
    directRef.current = false;
    askWorkers(workers, path).then((found) => {
      if (!current) return;
      setEmbeds(found.embeds);
      setStreams(found.streams);
      setNote(found.note);
      setLoading(false);
      // The server of the language of the website first (fr, ar, de, ...), else the first of the list.
      const preferred = siteLanguage ? found.embeds.findIndex((embed) => (embed.language || "") === siteLanguage) : -1;
      if (preferred > 0) setChosen(preferred);
      // No embed (or an old Worker that already gave the streams): the direct streams are asked at once.
      if (!found.embeds.length && !found.streams.length) {
        directRef.current = true;
        setDirectAsked(true);
      }
    });
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workerKey, path]);

  // Phase 2: only when no embed worked: direct=1 (our finder, streams signed /proxy by the Worker).
  useEffect(() => {
    if (!directAsked || streams.length) return;
    let current = true;
    setDirectLoading(true);
    askWorkers(workers, withDirect(path)).then((found) => {
      if (!current) return;
      setStreams(found.streams);
      if (!found.streams.length) setNote(found.note || "playback error");
      setDirectLoading(false);
    });
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [directAsked, workerKey, path]);

  const choices = useMemo<WatchChoice[]>(() => [
    ...embeds.map((embed): WatchChoice => ({
      kind: "embed", key: `embed:${embed.url}`, server: embed.server || "Video", language: embed.language || "",
      country: embed.country || "", version: "", embed,
    })),
    ...streams.map((stream): WatchChoice => ({
      kind: "stream", key: `stream:${stream.url}`, server: stream.server || "Video", language: stream.language || "",
      country: "", version: stream.version === "uncensored" || stream.version === "censored" ? stream.version : "", stream,
    })),
  ], [embeds, streams]);

  const picked = choices[chosen];
  const current = picked && !failed.includes(picked.key) ? picked : undefined;

  const askDirect = useCallback(() => {
    if (directRef.current) return;
    directRef.current = true;
    setDirectAsked(true);
  }, []);

  const fail = useCallback((key: string) => {
    if (!key) return;
    setFailed((old) => (old.includes(key) ? old : [...old, key]));
  }, []);

  /** A click on a server button: the server is tried again even if it failed before. */
  const choose = useCallback((index: number) => {
    const target = choices[index];
    if (target) setFailed((old) => old.filter((key) => key !== target.key));
    setChosen(index);
  }, [choices]);

  // If the chosen server failed (or the list changed), take the next one; when none is left, ask the direct streams.
  useEffect(() => {
    if (loading) return;
    if (!choices.length) {
      if (!directLoading && !directRef.current) askDirect();
      return;
    }
    const target = choices[chosen];
    if (target && !failed.includes(target.key)) return;
    const next = choices.findIndex((choice) => !failed.includes(choice.key));
    if (next >= 0) setChosen(next);
    else if (!directAsked) askDirect();
    else if (!directLoading) setNote("playback error");
  }, [choices, chosen, failed, loading, directAsked, directLoading, askDirect]);

  // An embed that does not even load in EMBED_TIMEOUT_MS is dead: the next server. Only once the player is shown
  // (no timer while the Play gate or the video ad is on screen: the iframe is not mounted yet).
  useEffect(() => {
    if (!ready || !current || current.kind !== "embed" || embedReady === current.key) return;
    const timer = setTimeout(() => fail(current.key), EMBED_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [ready, current, embedReady, fail]);

  // An embed that loads but has no video: the next server.
  useEmbedFailure(ready && current?.kind === "embed" ? current.embed.url : "", () => fail(current?.key ?? ""));

  return {
    choices, current, chosen, choose, loading: loading || directLoading, note,
    fail, markEmbed: (key: string) => setEmbedReady(key),
  };
}
