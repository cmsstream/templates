// HentaiWorld (hentaiworld.tv): HTML search -> series / video pages -> HLS master + MP4 on cdn.hentaiworld.tv.
import { titleScore } from "../match.mjs";

export const name = "hentaiworld";
const BASE = "https://hentaiworld.tv";
const REFERER = `${BASE}/`;

function links(html, prefix) {
  const seen = new Set();
  const found = [];
  const re = new RegExp(`href=["'](${prefix}[^"'#?]+)["']`, "g");
  for (const match of String(html).matchAll(re)) {
    const href = match[1];
    if (!seen.has(href)) {
      seen.add(href);
      found.push(href);
    }
  }
  return found;
}

const episodeOf = (href) => {
  const match = /-episode-(\d+)(?:-|$)/i.exec(href);
  return match ? Number(match[1]) : null;
};
const titleOf = (href) => href.slice(href.indexOf("/videos/") + "/videos/".length).replace(/-episode-\d+.*$/i, "").replace(/-+/g, " ");

/** The streams of one video page (exported for the tests). */
export function parseVideoPage(html) {
  const text = String(html ?? "");
  const urls = (re) => [...text.matchAll(re)].map((m) => m[0]).filter((u) => !/preview|sample|trailer/i.test(u));
  const hls = urls(/https:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*/g);
  const mp4 = urls(/https:\/\/[^"'\s<>\\]+\.mp4[^"'\s<>\\]*/g).filter((u) => /\/video\.mp4(?:\?|$)/i.test(u));
  const streams = [];
  const master = hls.find((u) => /\/master\.m3u8(\?|$)/i.test(u)) || hls[0];
  if (master) {
    streams.push({
      url: master, type: "hls", server: "HentaiWorld", quality: "auto", language: "en",
      headers: { Referer: REFERER }, subtitles: [], origin: name,
    });
  }
  if (mp4[0]) {
    streams.push({
      url: mp4[0], type: "mp4", server: "HentaiWorld MP4", quality: "HD", language: "en",
      headers: { Referer: REFERER }, subtitles: [], origin: name,
    });
  }
  return streams;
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
    const html = search.text;
    const series = links(html, "/series/")
      .map((href) => ({ href, slug: href.slice("/series/".length), score: titleScore(title, href.slice("/series/".length).replace(/-/g, " ")) }))
      .filter((item) => item.score >= 0.6)
      .sort((a, b) => b.score - a.score);
    const videos = links(html, "/videos/")
      .map((href) => ({ href, episode: episodeOf(href), score: titleScore(title, titleOf(href)) }))
      .filter((item) => item.score >= 0.6);

    let chosen = null;
    let matchedBy = "";
    // A series page has every episode (the search page may show only a part of them).
    for (const item of series.slice(0, 2)) {
      if (Date.now() > deadline) break;
      let page;
      try {
        page = await http.get(name, `${BASE}${item.href}`, { referer: REFERER, timeoutMs: 7000 });
      } catch {
        continue;
      }
      if (page.status !== 200) continue;
      const found = links(page.text, "/videos/").find((href) => episodeOf(href) === episode);
      if (found) {
        chosen = found;
        matchedBy = `series/${item.slug}`;
        break;
      }
    }
    if (!chosen) {
      const same = videos.filter((item) => item.episode === episode).sort((a, b) => b.score - a.score);
      if (same.length) {
        chosen = same[0].href;
        matchedBy = same[0].href.replace(/^\/videos\//, "");
      }
    }
    if (!chosen) {
      note = `no episode ${episode} for "${title}"`;
      continue;
    }
    if (Date.now() > deadline) break;
    let page;
    try {
      page = await http.get(name, `${BASE}${chosen}`, { referer: REFERER, timeoutMs: 7000 });
    } catch (error) {
      note = `video: ${error instanceof Error ? error.message : String(error)}`;
      continue;
    }
    if (page.status !== 200) {
      note = `video HTTP ${page.status}`;
      continue;
    }
    const streams = parseVideoPage(page.text);
    if (streams.length) return { streams, note: matchedBy };
    note = `no stream in ${chosen}`;
  }
  return { streams: [], note };
}
