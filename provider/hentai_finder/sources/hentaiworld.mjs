// HentaiWorld (hentaiworld.tv): HTML search -> series / video pages -> HLS master + MP4 on cdn.hentaiworld.tv.
// The version (censored / uncensored) is in the title / og:title of the video page (e.g. "Overflow Episode 1
// Uncensored Hentai"). A title can have two video pages, one for each version: every matching page is read.
import { pageTitles, titleScore, versionOf } from "../match.mjs";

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
  const version = versionOf(pageTitles(text));
  const urls = (re) => [...text.matchAll(re)].map((m) => m[0]).filter((u) => !/preview|sample|trailer/i.test(u));
  const hls = urls(/https:\/\/[^"'\s<>\\]+\.m3u8[^"'\s<>\\]*/g);
  const mp4 = urls(/https:\/\/[^"'\s<>\\]+\.mp4[^"'\s<>\\]*/g).filter((u) => /\/video\.mp4(?:\?|$)/i.test(u));
  const streams = [];
  const master = hls.find((u) => /\/master\.m3u8(\?|$)/i.test(u)) || hls[0];
  if (master) {
    streams.push({
      url: master, type: "hls", server: "HentaiWorld", quality: "auto", language: "en",
      headers: { Referer: REFERER }, subtitles: [], origin: name, version,
    });
  }
  if (mp4[0]) {
    streams.push({
      url: mp4[0], type: "mp4", server: "HentaiWorld MP4", quality: "HD", language: "en",
      headers: { Referer: REFERER }, subtitles: [], origin: name, version,
    });
  }
  return streams;
}

function videoCandidates(html, title, episode) {
  return links(html, "/videos/")
    .map((href) => ({ href, episode: episodeOf(href), score: titleScore(title, titleOf(href)) }))
    .filter((item) => item.episode === episode && item.score >= 0.6)
    .sort((a, b) => b.score - a.score);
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
    const fromSearch = videoCandidates(html, title, episode);

    const candidates = [];
    const seen = new Set();
    const add = (href) => {
      if (href && !seen.has(href)) {
        seen.add(href);
        candidates.push(href);
      }
    };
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
      for (const href of links(page.text, "/videos/")) {
        if (episodeOf(href) === episode) add(href);
      }
      if (candidates.length) break;
    }
    for (const item of fromSearch.slice(0, 4)) add(item.href);
    if (!candidates.length) {
      note = `no episode ${episode} for "${title}"`;
      continue;
    }

    const streams = [];
    const seenUrls = new Set();
    const versions = new Set();
    let matchedBy = "";
    for (const href of candidates.slice(0, 4)) {
      if (Date.now() > deadline) break;
      let page;
      try {
        page = await http.get(name, `${BASE}${href}`, { referer: REFERER, timeoutMs: 7000 });
      } catch (error) {
        note = `video: ${error instanceof Error ? error.message : String(error)}`;
        continue;
      }
      if (page.status !== 200) {
        note = `video HTTP ${page.status}`;
        continue;
      }
      const found = parseVideoPage(page.text);
      if (!found.length) continue;
      if (!matchedBy) matchedBy = href.replace(/^\/videos\//, "");
      for (const stream of found) {
        if (seenUrls.has(stream.url)) continue;
        seenUrls.add(stream.url);
        streams.push(stream);
      }
      if (found[0].version) versions.add(found[0].version);
      if (versions.has("uncensored") && versions.has("censored")) break;
    }
    if (streams.length) return { streams, note: matchedBy };
    if (!note) note = `no stream in ${candidates[0]}`;
  }
  return { streams: [], note };
}

/** The episode numbers of the matching series (from the series page, else from the search cards). */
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
    const html = search.text;
    const numbers = new Set();
    for (const item of links(html, "/videos/")) {
      const number = episodeOf(item);
      if (number && titleScore(title, titleOf(item)) >= 0.6) numbers.add(number);
    }
    const series = links(html, "/series/")
      .map((href) => ({ href, score: titleScore(title, href.slice("/series/".length).replace(/-/g, " ")) }))
      .filter((item) => item.score >= 0.6)
      .sort((a, b) => b.score - a.score);
    for (const item of series.slice(0, 2)) {
      if (Date.now() > deadline) break;
      let page;
      try {
        page = await http.get(name, `${BASE}${item.href}`, { referer: REFERER, timeoutMs: 6000 });
      } catch {
        continue;
      }
      if (page.status !== 200) continue;
      for (const href of links(page.text, "/videos/")) {
        const number = episodeOf(href);
        if (number) numbers.add(number);
      }
      if (numbers.size) break;
    }
    if (numbers.size) return [...numbers].sort((a, b) => a - b);
  }
  return [];
}
