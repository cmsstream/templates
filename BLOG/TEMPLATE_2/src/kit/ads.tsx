"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// Click ads: put data-ad-click="episode" on episode links and data-ad-click="video" on the video area.
import { useEffect, useMemo, useState } from "react";
import type { Ad } from "./cms";
import { AdQuestion, byZone, NeverBlockZone, useNeverBlock, videoAddress } from "./neverblock";

let country: Promise<string> | undefined;
const getCountry = () =>
  (country ??= fetch("/api/country").then((r) => r.json()).then((data) => data.country).catch(() => ""));

/** The ads that this visitor can see: device and country. The pages are the same for all, so the browser decides. */
export function useAds(ads: Ad[] | undefined, places: string[]) {
  const [shown, setShown] = useState<Ad[]>([]);
  const key = places.join();
  useEffect(() => {
    let gone = false;
    const device = matchMedia("(max-width: 48rem)").matches ? "phone" : "computer";
    const list = (ads ?? []).filter((ad) => key.split(",").includes(ad.place) && (ad.device === "all" || ad.device === device));
    (async () => {
      const here = list.some((ad) => ad.countries.length) ? await getCountry() : "";
      if (!gone) setShown(list.filter((ad) => !ad.countries.length || ad.countries.includes(here)));
    })();
    return () => { gone = true; };
  }, [ads, key]);
  return shown;
}

/** The code of the network runs in a closed frame: it cannot read or change this page. */
export function AdPlace({ label, ads, place, className }: { label: string; ads?: Ad[]; place: Ad["place"]; className?: string }) {
  const shown = useAds(ads, [place]);
  const path = useNeverBlock();
  if (!shown.length) return null;
  if (path) { // an ad blocker, and the visitor accepted: no class name and no frame that a filter list knows
    return (
      <div style={{ display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "var(--kit-gap)" }}>
        {shown.filter(byZone).map((ad) => <NeverBlockZone key={ad.id} path={path} zone={ad.zone!} label={label} width={ad.width} height={ad.height} />)}
      </div>
    );
  }
  return (
    <aside className={className ?? "kit-ads"} aria-label={label}>
      {shown.map((ad) => (
        <div key={ad.id} style={{ width: ad.width || undefined, maxWidth: "100%" }}>
          <small>{label}</small>
          <iframe title={label} width={ad.width} height={ad.height} loading="lazy" referrerPolicy="origin"
            style={{ maxWidth: "100%", border: 0, display: "block" }}
            sandbox="allow-scripts allow-popups allow-popups-to-escape-sandbox"
            srcDoc={`<!doctype html><base target="_blank"><style>body{margin:0;overflow:hidden}</style>${ad.code}`} />
        </div>
      ))}
    </aside>
  );
}

type Memory = Record<string, { day: string; count: number; last: number }>;

/** Count one ad for this visitor. Return false if the limit is reached. */
export function allowed(ad: Ad) {
  try {
    const memory: Memory = JSON.parse(localStorage.getItem("ads") ?? "{}");
    const day = new Date().toISOString().slice(0, 10);
    const old = memory[ad.id]?.day === day ? memory[ad.id] : { day, count: 0, last: 0 };
    if (old.count >= ad.per_day || Date.now() - old.last < ad.gap * 60_000) return false;
    localStorage.setItem("ads", JSON.stringify({ ...memory, [ad.id]: { day, count: old.count + 1, last: Date.now() } }));
    return true;
  } catch {
    return false; // no memory, no limit: show nothing
  }
}

/** A click on an episode or on the video opens the link of the ad in a new tab. */
export function ClickAds({ ads }: { ads?: Ad[] }) {
  const shown = useAds(ads, ["episode_click", "video_click"]);
  useEffect(() => {
    if (!shown.length) return;
    const click = (event: MouseEvent) => {
      const kind = (event.target as Element).closest("[data-ad-click]")?.getAttribute("data-ad-click");
      const place = kind === "episode" ? "episode_click" : kind === "video" ? "video_click" : "";
      const ad = place && shown.find((item) => item.place === place && allowed(item));
      if (ad) window.open(ad.url, "_blank", "noopener");
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [shown]);
  return null;
}

/** Scripts of the networks that run in the page: popunder, social bar, in-page push, push. Only the admin adds them. */
export function PageScripts({ ads }: { ads?: Ad[] }) {
  const shown = useAds(ads, ["page"]);
  const path = useNeverBlock();
  useEffect(() => {
    const added: Node[] = [];
    let gone = false;
    const add = (ad: Ad, code: string) => {
      const target = ad.location === "head" ? document.head : document.body;
      const fragment = document.createRange().createContextualFragment(code); // runs its <script> elements
      added.push(...fragment.childNodes);
      target.appendChild(fragment);
    };
    for (const ad of shown) {
      if (path && byZone(ad)) continue; // below
      if (path && ad.format === "exoclick.popunder") {
        fetch(`/${path}/x/${ad.id}`).then((r) => (r.ok ? r.text() : "")).then((code) => { if (code && !gone) add(ad, code); }, () => undefined);
      } else add(ad, ad.code);
    }
    return () => { gone = true; added.forEach((node) => node.parentNode?.removeChild(node)); };
  }, [shown, path]);
  return (
    <>
      <AdQuestion />
      {path && shown.filter(byZone).map((ad) => <NeverBlockZone key={ad.id} path={path} zone={ad.zone!} width={ad.width} height={ad.height} />)}
    </>
  );
}

/** The first video ad (VAST) that this visitor can see before the episode, or null. */
export function useVideoAd(ads?: Ad[]) {
  const shown = useAds(ads, ["video_start"]);
  const path = useNeverBlock();
  const ad = shown.find((item) => item.kind === "video") ?? null;
  const [address, setAddress] = useState("");
  useEffect(() => {
    let gone = false;
    setAddress("");
    if (path && ad?.format === "exoclick.vast") videoAddress(path, ad.url).then((found) => { if (!gone) setAddress(found); });
    return () => { gone = true; };
  }, [path, ad]);
  return useMemo(() => (ad && address ? { ...ad, url: address } : ad), [ad, address]);
}
