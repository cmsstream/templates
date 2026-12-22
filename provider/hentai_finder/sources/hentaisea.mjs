// HentaiSea (hentaisea.com): HTML search cards -> video page JSON-LD VideoObject contentUrl (MP4).
// The version comes from the card title / page title when it says "uncensored" or "censored".
import { pageTitles, plain, titleScore, versionOf } from "../match.mjs";

export const name = "hentaisea";
const BASE = "https://hentaisea.com";
const REFERER = `${BASE}/`;

export function parseSearch(html) {
  const text = String(html ?? "");
  const cards = [];
  const re = /<h3[^>]*class=["'][^"']*card__title[^"']*["'][^>]*>\s*<a[^>]+href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi;
  for (const match of text.matchAll(re)) cards.push({ href: match[1], title: plain(match[2]) });
  if (!cards.length) {
    for (const match of text.matchAll(/<a[^>]+href=["']([^"']*\/video\/[^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)) {
      const title = plain(match[2]);
      if (title) cards.push({ href: match[1], title });
    }
  }
  const seen = new Set();
  return cards
    .map((card) => ({ ...card, href: card.href.replace(/^https?:\/\/[^/]+/i, "") }))
    .filter((card) => card.href.startsWith("/video/") && !seen.has(card.href) && seen.add(card.href));
}

function episodeOf(card) {
  const slug = card.href.slice("/video/".length);
  const fromSlug = /-episode-(\d+)(?:-|$)/i.exec(slug);
  if (fromSlug) return Number(fromSlug[1]);
  const fromTitle = /\bepisode\s*(\d+)\b/i.exec(card.title);
  return fromTitle ? Number(fromTitle[1]) : 1;
}

const baseTitle = (card) => card.title.replace(/\s*[-–]\s*episode\s*\d+.*$/i, "").replace(/\s+episode\s+\d+$/i, "").trim();

export function extractMp4(html) {
  const text = String(html ?? "");
  for (const match of text.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const data = JSON.parse(match[1]);
      if (typeof data?.contentUrl === "string" && /^https:\/\//i.test(data.contentUrl)) return data.contentUrl;
    } catch {
      // fall through to the regex
    }
  }
  return /https:\/\/[^"'\s<>\\]+\/stream\/\d+\.mp4[^"'\s<>\\]*/.exec(text)?.[0] || "";
}

export async function find({ titles, episode, http, deadline = Infinity }) {
  let note = "";
  for (const title of titles.slice(0, 3)) {
    if (Date.now() > deadline) break;
    let search;
    try {
      search = await http.get(name, `${BASE}/search?q=${encodeURIComponent(title)}`, { referer: REFERER, timeoutMs: 7000 });
    } catch (error) {
      note = `search: ${error instanceof Error ? error.message : String(error)}`;
      continue;
    }
    if (search.status !== 200) {
      note = `search HTTP ${search.status}`;
      continue;
    }
    const ranked = parseSearch(search.text)
      .map((card) => ({
        ...card, episode: episodeOf(card), score: titleScore(title, baseTitle(card)),
        version: versionOf(card.title, card.href),
      }))
      .filter((card) => card.episode === episode && card.score >= 0.55)
      .sort((a, b) => b.score - a.score);
    // One page for each version that the search shows (uncensored, censored or unknown).
    const byVersion = new Map();
    for (const card of ranked) {
      if (!byVersion.has(card.version)) byVersion.set(card.version, card);
    }
    const streams = [];
    const seenUrls = new Set();
    let matched = "";
    for (const [cardVersion, card] of [...byVersion.entries()].slice(0, 2)) {
      if (Date.now() > deadline) break;
      let page;
      try {
        page = await http.get(name, `${BASE}${card.href}`, { referer: REFERER, timeoutMs: 7000 });
      } catch (error) {
        note = `video: ${error instanceof Error ? error.message : String(error)}`;
        continue;
      }
      if (page.status !== 200) {
        note = `video HTTP ${page.status}`;
        continue;
      }
      const url = extractMp4(page.text);
      if (!url || seenUrls.has(url)) {
        if (!url) note = `no mp4 in ${card.href}`;
        continue;
      }
      seenUrls.add(url);
      if (!matched) matched = card.href.slice("/video/".length);
      const version = versionOf(pageTitles(page.text), card.title, card.href) || cardVersion;
      streams.push({
        url, type: "mp4", server: "Hentaisea", quality: "HD", language: "en",
        headers: { Referer: REFERER }, subtitles: [], origin: name, version,
      });
    }
    if (streams.length) return { streams, note: matched };
    if (!ranked.length) note = `no episode ${episode} for "${title}"`;
  }
  return { streams: [], note };
}

/** The episode numbers found in the search cards of the matching title. */
export async function listEpisodes({ titles, http, deadline = Infinity }) {
  for (const title of titles.slice(0, 3)) {
    if (Date.now() > deadline) break;
    let search;
    try {
      search = await http.get(name, `${BASE}/search?q=${encodeURIComponent(title)}`, { referer: REFERER, timeoutMs: 6000 });
    } catch {
      continue;
    }
    if (search.status !== 200) continue;
    const numbers = new Set();
    for (const card of parseSearch(search.text)) {
      if (titleScore(title, baseTitle(card)) < 0.55) continue;
      const number = episodeOf(card);
      if (number) numbers.add(number);
    }
    if (numbers.size) return [...numbers].sort((a, b) => a - b);
  }
  return [];
}
