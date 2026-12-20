"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// NeverBlock: the visitor has an ad blocker → one question → the ExoClick ads come from the domain of the website (the Worker:
// TEMPLATES/worker/src/neverblock.ts). Only when the admin ticked it in the CMS, and only in the static build: the Worker puts
// the settings (window.__SITE__.never_block = the path of the ads) in the page.
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Site } from "./cms";
import { wordsFor } from "./text";

const settings = () => (typeof window === "undefined" ? undefined : (window as unknown as { __SITE__?: Site }).__SITE__);
const wait = (ms: number) => new Promise((done) => setTimeout(done, ms));

/** A blocker hides the bait, or stops the request to the ad server. */
async function hasBlocker() {
  const network = fetch("https://a.magsrv.com/ad-provider.js", { mode: "no-cors", cache: "no-store" }).then(() => false, () => true);
  const bait = document.createElement("div");
  bait.className = "adsbox ad-banner ad-placement textads banner-ads";
  bait.style.cssText = "position:absolute;left:-9999px;width:10px;height:10px";
  document.body.append(bait);
  await wait(150);
  const hidden = bait.offsetHeight === 0 || getComputedStyle(bait).display === "none";
  bait.remove();
  return hidden || network;
}

const KEY = "ads-choice";
const DAYS = { yes: 30, no: 1 }; // ask again after this time
function savedChoice(): boolean | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null") as { yes: boolean; until: number } | null;
    return saved && saved.until > Date.now() ? saved.yes : null;
  } catch {
    return null;
  }
}

let answer: ((yes: boolean) => void) | null = null; // the question waits for this visitor
let show: (() => void) | null = null;
let decided: Promise<string> | undefined;

/** The path of the ads on this domain, or "" (no blocker, not accepted, or not enabled). Decided once for each page load. */
function neverBlock(): Promise<string> {
  return (decided ??= (async () => {
    const site = settings();
    if (!site?.never_block || !site.ads?.some((ad) => ad.zone) || !(await hasBlocker())) return "";
    const saved = savedChoice();
    if (saved !== null) return saved ? site.never_block : "";
    while (site.age_group === "18" && !document.cookie.split("; ").includes("adult=1")) await wait(500); // the age gate first
    const yes = await new Promise<boolean>((done) => { answer = done; show?.(); });
    try {
      localStorage.setItem(KEY, JSON.stringify({ yes, until: Date.now() + (yes ? DAYS.yes : DAYS.no) * 86_400_000 }));
    } catch {
      // no memory: the question comes again on the next page
    }
    return yes ? site.never_block : "";
  })());
}

export function useNeverBlock() {
  const [path, setPath] = useState("");
  useEffect(() => {
    let gone = false;
    neverBlock().then((found) => { if (!gone) setPath(found); });
    return () => { gone = true; };
  }, []);
  return path;
}

/** "Ad blocker detected": the visitor accepts the ads, or continues without them. */
export function AdQuestion() {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    show = () => setOpen(true);
    if (answer) setOpen(true);
    return () => { show = null; };
  }, []);
  useEffect(() => {
    if (!open) return;
    const before = document.activeElement as HTMLElement | null;
    const page = [...document.body.children].filter((part) => !part.classList.contains("kit-gate"));
    page.forEach((part) => part.setAttribute("inert", ""));
    button.current?.focus();
    return () => { page.forEach((part) => part.removeAttribute("inert")); before?.focus?.(); };
  }, [open]);
  if (!open) return null;
  const t = wordsFor(settings()?.language ?? "en");
  const choose = (yes: boolean) => { setOpen(false); answer?.(yes); answer = null; };
  return createPortal(
    <div className="kit-gate" role="dialog" aria-modal="true" aria-labelledby="kit-question-title" aria-describedby="kit-question-text"
      onKeyDown={(event) => { if (event.key === "Escape") choose(false); }}>
      <div>
        <h1 id="kit-question-title">{t.blockerTitle}</h1>
        <p id="kit-question-text">{t.blockerText}</p>
        <div className="kit-actions">
          <button ref={button} className="kit-button" onClick={() => choose(true)}>{t.blockerYes}</button>
          <button className="kit-button kit-quiet" onClick={() => choose(false)}>{t.blockerNo}</button>
        </div>
      </div>
    </div>, document.body);
}

type Item = { image: string; url: string; title: string; text: string };
type Zone = { zone: string; type: string; width: number; height: number; top: boolean; left: boolean; minutes: number; items: Item[] };

// The zones of one page go in one request.
let waiting: { zone: string; done: (found: Zone | null) => void }[] = [];
function askZone(path: string, zone: string): Promise<Zone | null> {
  return new Promise((done) => {
    waiting.push({ zone, done });
    if (waiting.length > 1) return;
    setTimeout(async () => {
      const all = waiting;
      waiting = [];
      const found: Zone[] = await fetch(`/${path}/z?z=${all.map((w) => w.zone).join()}`).then((r) => r.json()).catch(() => []);
      all.forEach((w) => w.done(found.find((z) => z.zone === w.zone) ?? null));
    }, 50);
  });
}

const closedKey = (zone: string) => `closed-${zone}`;
function isClosed(zone: string) {
  try {
    return Number(localStorage.getItem(closedKey(zone))) > Date.now();
  } catch {
    return false;
  }
}

/** One zone: a banner or a native ad in its place; a sticky banner or an instant message at the edge of the window. */
export function NeverBlockZone({ path, zone, label, width, height }: { path: string; zone: string; label?: string; width: number; height: number }) {
  const [found, setFound] = useState<Zone | null>(null);
  useEffect(() => {
    let gone = false;
    if (!isClosed(zone)) askZone(path, zone).then((z) => { if (!gone) setFound(z); });
    return () => { gone = true; };
  }, [path, zone]);
  if (!found?.items.length) return null;
  const t = wordsFor(settings()?.language ?? "en");
  const name = label ?? t.ad;
  const floats = found.type === "sticky_banner" || found.type === "instant_message";
  const many = found.items.length > 1;
  const w = found.width || (floats ? 0 : width), h = found.height || (floats ? 0 : height); // the size of the unit is for its place
  const shut = () => {
    try {
      localStorage.setItem(closedKey(zone), String(Date.now() + (found.minutes || 60) * 60_000));
    } catch {
      // no memory: it shows again on the next page
    }
    setFound(null);
  };
  const edge = found.type === "sticky_banner"
    ? { [found.top ? "top" : "bottom"]: 0, left: "50%", transform: "translateX(-50%)" }
    : { [found.top ? "top" : "bottom"]: 12, [found.left ? "left" : "right"]: 12 };
  return (
    <div role="complementary" aria-label={name}
      style={floats ? { position: "fixed", zIndex: 60, maxWidth: found.type === "sticky_banner" ? "100vw" : "calc(100vw - 24px)", background: "var(--kit-surface)", color: "var(--kit-text)", ...edge } : { maxWidth: "100%" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 8 }}>
        <small style={{ fontSize: "0.7rem", opacity: 0.6 }}>{name}</small>
        {floats && (
          <button type="button" onClick={shut} aria-label={t.close}
            style={{ minWidth: 44, minHeight: 44, border: 0, background: "transparent", color: "inherit", cursor: "pointer", fontSize: "1.25rem" }}>×</button>
        )}
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
        {found.items.map((item) => (
          <a key={item.url} href={item.url} target="_blank" rel="noopener sponsored nofollow"
            style={{ display: "block", maxWidth: "100%", width: many ? 180 : w || undefined, color: "inherit" }}>
            <img src={item.image} alt={item.title || name} width={many ? 180 : w || undefined} height={many ? undefined : h || undefined}
              style={{ display: "block", maxWidth: "100%", height: "auto" }} />
            {item.title && <span style={{ display: "block", fontSize: "0.8rem", fontWeight: 600 }}>{item.title}</span>}
            {item.text && <span style={{ display: "block", fontSize: "0.75rem", opacity: 0.8 }}>{item.text}</span>}
          </a>
        ))}
      </div>
    </div>
  );
}

/** The formats of the NeverBlock API. Popunders and video ads use the ad domain of these days. */
const ZONE_FORMATS = ["exoclick.banner", "exoclick.sticky_banner", "exoclick.native", "exoclick.instant_message", "exoclick.in_page_push"];
export const byZone = (ad: { zone?: string; format?: string }) => !!ad.zone && ZONE_FORMATS.includes(ad.format ?? "");

/** The same VAST address on the ad domain of these days. */
export async function videoAddress(path: string, address: string): Promise<string> {
  try {
    const { domain } = (await (await fetch(`/${path}/d`)).json()) as { domain: string };
    if (!domain) return address;
    const url = new URL(address);
    url.hostname = domain;
    url.searchParams.set("block", "1");
    return url.toString();
  } catch {
    return address;
  }
}
