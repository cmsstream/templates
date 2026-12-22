// Hentaigasm (hentaigasm.com): HTML search -> post page -> JW Player setup file (MP4 on hgasm2.com).
// The version comes from the slug / title (most posts are "uncensored").
import { decodeEntities, pageTitles, plain, titleScore, versionOf } from "../match.mjs";

export const name = "hentaigasm";
const BASE = "https://hentaigasm.com";
const REFERER = `${BASE}/`;
const SKIP = new Set(["hentai", "category", "genre", "genres", "author", "tag", "tags", "page", "feed", "wp-json", "wp-admin", "xmlrpc", "search"]);

/** The episode number and the title without the episode number / quality words of a post slug. */
export function episodeInfo(slug) {
  const drop = new Set(["uncensored", "censored", "subbed", "dubbed", "hd", "raw", "english", "sub", "dub"]);
  const tokens = String(slug ?? "").toLowerCase().split("-").filter(Boolean);
  const cleaned = [];
  for (let i = 0; i < tokens.length; i++) {
    if (tokens[i] === "season" && /^\d+$/.test(tokens[i + 1] ?? "")) {
      i++;
      continue;
    }
    if (drop.has(tokens[i])) continue;
    cleaned.push(tokens[i]);
  }
  let episode = null;
  let cut = cleaned.length;
  // "episode 2" first: a number in the title ("Real Eroge Situation 2") is not the episode.
  const marked = cleaned.findIndex((token, i) => token === "episode" && /^\d{1,3}$/.test(cleaned[i + 1] ?? ""));
  if (marked >= 0) {
    episode = Number(cleaned[marked + 1]);
    cut = marked;
  } else {
    const single = cleaned.findIndex((token) => /^\d{1,3}$/.test(token) && Number(token) >= 1 && Number(token) <= 100);
    if (single >= 0) {
      episode = Number(cleaned[single]);
      cut = single;
    }
  }
  return { episode, base: cleaned.slice(0, cut).join(" ") };
}

export function parseSearch(html) {
  const text = String(html ?? "");
  const found = [];
  const seen = new Set();
  const re = /<a[^>]+href=["'](?:https?:\/\/hentaigasm\.com)?\/([a-z0-9][a-z0-9-]*)\/?["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of text.matchAll(re)) {
    const slug = match[1];
    if (seen.has(slug) || SKIP.has(slug) || slug.length < 4) continue;
    seen.add(slug);
    const label = plain(match[2]);
    found.push({ slug, label, href: `${BASE}/${slug}/` });
  }
  return found;
}

export function extractFile(html) {
  const text = String(html ?? "");
  const setup = /jwplayer\([^)]*\)\.setup\(\s*\{([\s\S]*?)\}\s*\)/i.exec(text)?.[1] || "";
  const raw = /["']?file["']?\s*:\s*["']([^"']+)["']/i.exec(setup)?.[1]
    || /(?:^|[^a-z0-9_])["']?file["']?\s*:\s*["']([^"']+)["']/i.exec(text)?.[1] || "";
  const cleaned = decodeEntities(raw).trim();
  if (!/^https?:\/\//i.test(cleaned)) return "";
  try {
    return encodeURI(cleaned);
  } catch {
    return "";
  }
}

export async function find({ titles, episode, http, deadline = Infinity }) {
  let note = "";
  for (const title of titles.slice(0, 3)) {
    if (Date.now() > deadline) break;
    let search;
    try {
      search = await http.get(name, `${BASE}/?s=${encodeURIComponent(title)}`, { referer: REFERER, timeoutMs: 7000 });
    } catch (error) {
      note = `search: ${error instanceof Error ? error.message : String(error)}`;
      continue;
    }
    if (search.status !== 200) {
      note = `search HTTP ${search.status}`;
      continue;
    }
    const ranked = parseSearch(search.text)
      .map((item) => {
        const info = episodeInfo(item.slug);
        return {
          ...item, ...info, version: versionOf(item.slug, item.label),
          score: Math.max(titleScore(title, info.base), titleScore(title, item.label) * 0.8),
        };
      })
      .filter((item) => item.episode === episode && item.score >= 0.6)
      .sort((a, b) => b.score - a.score);
    // One post for each version that the search shows (uncensored, censored or unknown).
    const byVersion = new Map();
    for (const item of ranked) {
      if (!byVersion.has(item.version)) byVersion.set(item.version, item);
    }
    const streams = [];
    const seenUrls = new Set();
    let matched = "";
    for (const [itemVersion, item] of [...byVersion.entries()].slice(0, 2)) {
      if (Date.now() > deadline) break;
      let page;
      try {
        page = await http.get(name, item.href, { referer: REFERER, timeoutMs: 7000 });
      } catch (error) {
        note = `video: ${error instanceof Error ? error.message : String(error)}`;
        continue;
      }
      if (page.status !== 200) {
        note = `video HTTP ${page.status}`;
        continue;
      }
      const url = extractFile(page.text);
      if (!url || seenUrls.has(url)) {
        if (!url) note = `no video in ${item.slug}`;
        continue;
      }
      seenUrls.add(url);
      if (!matched) matched = item.slug;
      const version = versionOf(pageTitles(page.text), item.slug, item.label) || itemVersion;
      streams.push({
        url, type: "mp4", server: "Hentaigasm", quality: "HD", language: "en",
        headers: { Referer: REFERER }, subtitles: [], origin: name, version,
      });
    }
    if (streams.length) return { streams, note: matched };
    if (!ranked.length) note = `no episode ${episode} for "${title}"`;
  }
  return { streams: [], note };
}

/** The episode numbers found in the post slugs of the matching title. */
export async function listEpisodes({ titles, http, deadline = Infinity }) {
  for (const title of titles.slice(0, 3)) {
    if (Date.now() > deadline) break;
    let search;
    try {
      search = await http.get(name, `${BASE}/?s=${encodeURIComponent(title)}`, { referer: REFERER, timeoutMs: 6000 });
    } catch {
      continue;
    }
    if (search.status !== 200) continue;
    const numbers = new Set();
    for (const item of parseSearch(search.text)) {
      const info = episodeInfo(item.slug);
      if (!info.episode) continue;
      const score = Math.max(titleScore(title, info.base), titleScore(title, item.label) * 0.8);
      if (score >= 0.6) numbers.add(info.episode);
    }
    if (numbers.size) return [...numbers].sort((a, b) => a - b);
  }
  return [];
}
