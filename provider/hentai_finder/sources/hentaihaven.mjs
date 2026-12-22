// HentaiHaven (hentaihaven.xxx): JSON search -> watch page with the episodes -> episode JSON-LD VideoObject
// contentUrl (HLS master playlist). The version comes from the title when it says it, else from the two site
// collections /series/uncensored/ and /series/censored/ (kept 10 minutes in memory).
import { escapeRegex, pageTitles, titleScore, versionOf } from "../match.mjs";

export const name = "hentaihaven";
const BASE = "https://hentaihaven.xxx";
const REFERER = `${BASE}/`;
const API = `${BASE}/api/manga/`;

let collections = { until: 0, uncensored: new Set(), censored: new Set() };

async function collectionSlugs(http, deadline) {
  if (collections.until > Date.now()) return collections;
  const read = async (path) => {
    try {
      if (Date.now() > deadline) return new Set();
      const page = await http.get(name, `${BASE}${path}`, { referer: REFERER, timeoutMs: 6000 });
      if (page.status !== 200) return new Set();
      return new Set([...page.text.matchAll(/href=["']\/watch\/([^"'/]+)\/?["']/g)].map((m) => m[1]));
    } catch {
      return new Set();
    }
  };
  const [uncensored, censored] = await Promise.all([read("/series/uncensored/"), read("/series/censored/")]);
  collections = { until: Date.now() + 10 * 60 * 1000, uncensored, censored };
  return collections;
}

export function extractM3u8(html) {
  const text = String(html ?? "");
  for (const match of text.matchAll(/<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi)) {
    try {
      const stack = [JSON.parse(match[1])];
      while (stack.length) {
        const item = stack.pop();
        if (!item || typeof item !== "object") continue;
        for (const value of Object.values(item)) {
          if (typeof value === "string" && /^https:\/\//i.test(value) && /\.m3u8(\?|$)/i.test(value)) return value;
          if (value && typeof value === "object") stack.push(value);
        }
      }
    } catch {
      // not JSON: the regex below still finds the address
    }
  }
  const plain = /https:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*/.exec(text)?.[0] || "";
  return /preview/i.test(plain) ? "" : plain;
}

export function parseSearch(text) {
  try {
    const body = JSON.parse(text);
    const items = Array.isArray(body?.data) ? body.data : Array.isArray(body) ? body : [];
    return items.filter((item) => item && typeof item.slug === "string").map((item) => ({
      slug: item.slug,
      title: typeof item.title?.rendered === "string" ? item.title.rendered : typeof item.title === "string" ? item.title : item.slug,
    }));
  } catch {
    return [];
  }
}

export async function find({ titles, episode, http, deadline = Infinity }) {
  let note = "";
  for (const title of titles.slice(0, 3)) {
    if (Date.now() > deadline) break;
    let search;
    try {
      const query = new URLSearchParams({ per_page: "24", live: "1", locale: "en", orderby: "date", order: "desc", search: title });
      search = await http.get(name, `${API}?${query}`, {
        referer: `${BASE}/search/?q=${encodeURIComponent(title)}`, headers: { Accept: "application/json" }, timeoutMs: 7000,
      });
    } catch (error) {
      note = `search: ${error instanceof Error ? error.message : String(error)}`;
      continue;
    }
    if (search.status !== 200) {
      note = `search HTTP ${search.status}`;
      continue;
    }
    const ranked = parseSearch(search.text)
      .map((item) => ({ ...item, score: titleScore(title, item.title) }))
      .filter((item) => item.score >= 0.6)
      .sort((a, b) => b.score - a.score);
    if (!ranked.length) {
      note = `no match for "${title}"`;
      continue;
    }
    for (const item of ranked.slice(0, 2)) {
      if (Date.now() > deadline) break;
      const archives = collectionSlugs(http, deadline);
      let series;
      try {
        series = await http.get(name, `${BASE}/watch/${item.slug}/`, { referer: REFERER, timeoutMs: 7000 });
      } catch (error) {
        note = `watch: ${error instanceof Error ? error.message : String(error)}`;
        continue;
      }
      if (series.status !== 200) {
        note = `watch HTTP ${series.status}`;
        continue;
      }
      const episodeRe = new RegExp(
        `href=["'](?:https?:\\/\\/${escapeRegex("hentaihaven.xxx")})?(\\/watch\\/${escapeRegex(item.slug)}\\/episode-(\\d+)\\/?)["']`, "g",
      );
      const episodes = [...series.text.matchAll(episodeRe)].map((match) => ({ href: match[1], number: Number(match[2]) }));
      const chosen = episodes.find((entry) => entry.number === episode);
      let pageText = "";
      if (chosen) {
        if (Date.now() > deadline) break;
        let page;
        try {
          page = await http.get(name, `${BASE}${chosen.href}`, { referer: REFERER, timeoutMs: 7000 });
        } catch (error) {
          note = `episode: ${error instanceof Error ? error.message : String(error)}`;
          continue;
        }
        if (page.status !== 200) {
          note = `episode HTTP ${page.status}`;
          continue;
        }
        pageText = page.text;
      } else if (episode === 1 && extractM3u8(series.text)) {
        pageText = series.text; // a single-video title: the watch page is the episode
      } else {
        note = `no episode ${episode} for ${item.slug}`;
        continue;
      }
      const url = extractM3u8(pageText);
      if (!url) {
        note = `no m3u8 for ${item.slug}`;
        continue;
      }
      const known = await archives;
      const version = versionOf(pageTitles(pageText), pageTitles(series.text), item.title)
        || (known.uncensored.has(item.slug) ? "uncensored" : known.censored.has(item.slug) ? "censored" : "");
      return {
        streams: [{
          url, type: "hls", server: "HentaiHaven", quality: "auto", language: "en",
          headers: { Referer: REFERER }, subtitles: [], origin: name, version,
        }],
        note: item.slug,
      };
    }
  }
  return { streams: [], note };
}

/** The episode numbers of the matching series (from the episode links of its watch page). */
export async function listEpisodes({ titles, http, deadline = Infinity }) {
  for (const title of titles.slice(0, 3)) {
    if (Date.now() > deadline) break;
    let search;
    try {
      const query = new URLSearchParams({ per_page: "24", live: "1", locale: "en", orderby: "date", order: "desc", search: title });
      search = await http.get(name, `${API}?${query}`, {
        referer: `${BASE}/search/?q=${encodeURIComponent(title)}`, headers: { Accept: "application/json" }, timeoutMs: 6000,
      });
    } catch {
      continue;
    }
    if (search.status !== 200) continue;
    const ranked = parseSearch(search.text)
      .map((item) => ({ ...item, score: titleScore(title, item.title) }))
      .filter((item) => item.score >= 0.6)
      .sort((a, b) => b.score - a.score);
    for (const item of ranked.slice(0, 2)) {
      if (Date.now() > deadline) break;
      let page;
      try {
        page = await http.get(name, `${BASE}/watch/${item.slug}/`, { referer: REFERER, timeoutMs: 6000 });
      } catch {
        continue;
      }
      if (page.status !== 200) continue;
      const episodeRe = new RegExp(
        `href=["'](?:https?:\\/\\/${escapeRegex("hentaihaven.xxx")})?(\\/watch\\/${escapeRegex(item.slug)}\\/episode-(\\d+)\\/?)["']`, "g",
      );
      const numbers = new Set([...page.text.matchAll(episodeRe)].map((match) => Number(match[2])).filter((n) => n > 0));
      if (!numbers.size && extractM3u8(page.text)) numbers.add(1);
      if (numbers.size) return [...numbers].sort((a, b) => a - b);
    }
  }
  return [];
}
