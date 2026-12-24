// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The connection of a template to the CMS: the settings of the website and the reports.
// Titles and videos come from the API links (replicas) of our servers: see aggregator.ts and replicas.ts.
import { headers } from "next/headers";

export type Ad = {
  id: number; kind: "place" | "page" | "link" | "video" | "push";
  place: "header" | "content" | "player" | "footer" | "page" | "episode_click" | "video_click" | "video_start";
  device: "all" | "phone" | "computer"; countries: string[]; per_day: number; gap: number; code: string; url: string;
  width: number; height: number; location: "head" | "body"; skip: number; file: { name: string; content: string } | null;
  zone?: string; format?: string; // an ExoClick ad of a website with NeverBlock (neverblock.tsx)
};
export type Theme = {
  brand: string; background: string; surface: string; text: string; spacing: "compact" | "normal" | "relaxed";
};
export type Verification = { kind: "meta" | "file"; name: string; content: string };
export type Site = {
  host: string; name: string; category: string; age_group: "all" | "18"; language: string; // en, fr, ar, de, nl, sv, da, nb, fi, es, pt, it, ru, pl, tr
  content_language?: string; // the language of the website when `language` is the one of the visitor (language.ts)
  description: string; logo_url: string; icon_url: string; color: string; dark: boolean; contact: string;
  legal: string; shows_ads: boolean; theme?: Theme; ads?: Ad[]; verify?: Verification[];
  style?: string | null; // ADR-002: one of styles.json. Empty: the colors of `theme` (the old way)
  search: { api: "anilist"; adult: boolean; hidden: number[] } | null;
  hidden?: { catalog: string; id: string }[]; // the titles that the admin hid, in all the catalogs
  analytics?: { token: string } | null; // Cloudflare Web Analytics (kit/analytics.tsx)
  never_block?: string; // NeverBlock is on: the path of its ads on this domain (neverblock.tsx)
  social?: Partial<Record<"facebook" | "tiktok" | "discord" | "youtube" | "instagram" | "x", string>>; // the profiles (social-links.tsx)
  proxy_workers?: string[]; // video proxy Workers (CMS → PROXY): the static build asks them for the streams
};
const NEW = 60_000;
const OLD = 24 * 60 * 60_000;
const memory = new Map<string, { time: number; site: Site | null }>();

const ask = (path: string, host: string) => {
  const address = new URL(`/api/catalog/${path}`, process.env.CMS_URL);
  address.searchParams.set("site", host);
  return fetch(address, {
    headers: { Authorization: `Bearer ${process.env.CMS_KEY}` },
    signal: AbortSignal.timeout(15_000),
    cache: "no-store",
  });
};

/** The address of the website. The Cloudflare Worker sends it in X-Site-Host. */
export const hostOf = (list: Headers) =>
  (process.env.SITE_HOST || list.get("x-site-host") || list.get("host") || "").toLowerCase().split(":")[0];

/** The settings of one website. If the CMS stops, the last settings stay for one day. */
export async function loadSite(host: string): Promise<Site | null> {
  const saved = memory.get(host);
  if (saved && Date.now() - saved.time < NEW) return saved.site;
  try {
    const response = await ask("site", host);
    if (!response.ok && response.status !== 404) throw new Error(`CMS ${response.status}`);
    const site = response.ok ? ((await response.json()) as Site) : null;
    if (memory.size > 500) memory.clear();
    memory.set(host, { time: Date.now(), site });
    return site;
  } catch (error) {
    if (saved && Date.now() - saved.time < OLD) return saved.site;
    throw error;
  }
}

/** The settings of the website of this visit (server components and route handlers). */
export async function getSite(): Promise<Site> {
  const site = await loadSite(hostOf(await headers()));
  if (!site) throw new Error("This website is not online."); // the proxy stops these visits before
  return site;
}

/** The admin hid this title (catalog: anilist, tmdb, ...). */
export const isHidden = (site: Site, catalog: string, id: string | number) =>
  (site.hidden ?? []).some((t) => t.catalog === catalog && t.id === String(id));

/** AniList is permitted for this website, and the title is not hidden by the admin. */
export const aniListAllowed = (site: Site, id?: number) =>
  site.search?.api === "anilist" && (id === undefined || !site.search.hidden.includes(id));
