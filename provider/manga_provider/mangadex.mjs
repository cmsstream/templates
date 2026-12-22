// MangaDex source of the manga provider: one series (by AniList / MangaUpdates / MAL id or title) -> chapters ->
// page pictures through the official public API (https://api.mangadex.org).
// MangaDex refuses a browser User-Agent with a bot challenge: a descriptive non-browser User-Agent is required.
const DEFAULT_UA = "ScoplitManga/1.0 (contact: cmsstream9@gmail.com)";
const BASE = "https://api.mangadex.org";
const RATINGS = new Set(["safe", "suggestive", "erotica", "pornographic"]);

async function defaultFetchJson(url, { headers = {}, timeoutMs = 12_000 } = {}) {
  const answer = await fetch(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
  const text = await answer.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    // not JSON
  }
  return { status: answer.status, json, text };
}

const normalize = (value) => String(value ?? "").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const chapterNumber = (value) => {
  const number = Number.parseFloat(String(value ?? ""));
  return Number.isFinite(number) ? number : Number.MAX_SAFE_INTEGER;
};

export function createMangaDex({
  base = process.env.MANGADEX_API_BASE || BASE,
  userAgent = process.env.MANGADEX_USER_AGENT || DEFAULT_UA,
  fetchJson = defaultFetchJson,
  cacheSeconds = 600,
  log = () => {},
} = {}) {
  const root = String(base).replace(/\/+$/, "");
  const cache = new Map();

  async function ask(path, params = {}) {
    const url = new URL(`${root}${path}`);
    for (const [key, value] of Object.entries(params)) {
      if (Array.isArray(value)) for (const item of value) url.searchParams.append(key, String(item));
      else if (value !== undefined && value !== null && value !== "") url.searchParams.set(key, String(value));
    }
    const address = url.toString();
    const saved = cache.get(address);
    if (saved && saved.until > Date.now()) return saved.value;
    const answer = await fetchJson(address, { headers: { "User-Agent": userAgent, Accept: "application/json" } });
    if (answer.status !== 200 || !answer.json) throw new Error(`mangadex HTTP ${answer.status} ${path}`);
    if (cache.size > 300) cache.clear();
    cache.set(address, { until: Date.now() + cacheSeconds * 1000, value: answer.json });
    return answer.json;
  }

  function ratingsOf(input) {
    const values = String(input || "safe,suggestive").split(",").map((value) => value.trim().toLowerCase()).filter((value) => RATINGS.has(value));
    return values.length ? [...new Set(values)] : ["safe", "suggestive"];
  }

  function matchingManga(results, { anilist, mangaupdates, mal, title }) {
    const wanted = normalize(title);
    const link = (manga, key) => String(manga?.attributes?.links?.[key] || "");
    const namesOf = (manga) => {
      const a = manga.attributes || {};
      return [a.title?.en, ...Object.values(a.title || {}), ...(a.altTitles || []).flatMap((item) => Object.values(item || {}))]
        .filter((value) => typeof value === "string").map(normalize).filter(Boolean);
    };
    // 1. Exact AniList / MAL links first (a MangaUpdates link can be shared by a coloured or doujin edition).
    if (anilist) {
      const found = results.find((manga) => link(manga, "al") === String(anilist));
      if (found) return { manga: found, matched: "anilist" };
    }
    if (mal) {
      const found = results.find((manga) => link(manga, "mal") === String(mal));
      if (found) return { manga: found, matched: "mal" };
    }
    if (mangaupdates) {
      const same = results.filter((manga) => link(manga, "mu") === String(mangaupdates));
      if (same.length) {
        const exact = same.find((manga) => wanted && namesOf(manga).includes(wanted));
        return { manga: exact || same[0], matched: "mangaupdates" };
      }
    }
    // 2. No ID link: accept only a title that is exactly the same (or one title contains the other).
    let best = null;
    for (const manga of results) {
      let score = 0;
      for (const name of namesOf(manga)) {
        if (wanted && name === wanted) score = Math.max(score, 2);
        else if (wanted && (name.includes(wanted) || wanted.includes(name))) score = Math.max(score, 1);
      }
      if (score && (!best || score > best.score)) best = { manga, score };
    }
    return best ? { manga: best.manga, matched: "title" } : null;
  }

  /** Find the MangaDex manga and its chapters. Returns { mangaId, language, chapters, trace }. */
  async function findChapters({ anilist = "", mangaupdates = "", mal = "", title = "", language = "en", rating = "safe,suggestive" } = {}) {
    const ratings = ratingsOf(rating);
    if (!title && !anilist && !mangaupdates && !mal) return { chapters: [], trace: [] };
    const trace = [];
    const searchTerms = title ? [title] : [];
    let match = null;
    for (const term of searchTerms) {
      const found = await ask("/manga", {
        title: term, limit: 20, "contentRating[]": ratings, "includes[]": "cover_art",
        ...(language ? {} : {}),
      });
      const result = matchingManga(Array.isArray(found?.data) ? found.data : [], { anilist, mangaupdates, mal, title: term });
      if (result) {
        match = result;
        break;
      }
    }
    if (!match) {
      trace.push({ provider: "mangadex", step: "search", status: "empty", note: `no manga for "${title || anilist}"` });
      return { chapters: [], trace };
    }
    const mangaId = match.manga.id;
    const langs = [...new Set([String(language || "en").toLowerCase(), String(language || "en").toLowerCase() === "es" ? "es-la" : "", "en"].filter(Boolean))];
    let chapters = [];
    let chosen = langs[0];
    for (const code of langs) {
      const feed = await ask(`/manga/${mangaId}/feed`, {
        limit: 500, "translatedLanguage[]": code, "order[chapter]": "asc", "contentRating[]": ratings,
        "includes[]": "scanlation_group",
      });
      const rows = Array.isArray(feed?.data) ? feed.data : [];
      const seen = new Set();
      const found = [];
      for (const row of rows) {
        const a = row.attributes || {};
        if (a.externalUrl || !(Number(a.pages) > 0)) continue;
        const number = String(a.chapter ?? "").trim() || "1";
        if (seen.has(number)) continue;
        seen.add(number);
        found.push({
          id: row.id,
          number,
          volume: a.volume === null || a.volume === undefined || a.volume === "" ? null : String(a.volume),
          title: a.title || "",
          language: a.translatedLanguage || code,
          pages: Number(a.pages) || 0,
          date: String(a.publishAt || "").slice(0, 10),
        });
      }
      if (found.length) {
        chapters = found.sort((a, b) => chapterNumber(a.number) - chapterNumber(b.number));
        chosen = code;
        break;
      }
    }
    trace.push({
      provider: "mangadex", step: "chapters", status: chapters.length ? "ok" : "empty",
      note: chapters.length ? `${chapters.length} chapter(s) - ${mangaId}` : `no chapter (${langs.join(", ")}) - ${mangaId}`,
    });
    log(`mangadex ${mangaId} (${match.matched}) -> ${chapters.length} chapter(s) ${chosen}`);
    return { mangaId, language: chosen, chapters, trace };
  }

  /** The page pictures of one chapter (at-home server). Returns [{ url }]. */
  async function pagesOf({ chapter } = {}) {
    const id = String(chapter || "").trim();
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) throw new Error("bad chapter id");
    const at = await ask(`/at-home/server/${id}`);
    const baseUrl = String(at?.baseUrl || "").replace(/\/+$/, "");
    const hash = String(at?.chapter?.hash || "");
    if (!/^https:\/\//i.test(baseUrl) || !hash) throw new Error("mangadex at-home answer is empty");
    const files = Array.isArray(at?.chapter?.data) ? at.chapter.data : [];
    const saver = Array.isArray(at?.chapter?.dataSaver) ? at.chapter.dataSaver : [];
    const useSaver = !files.length && saver.length > 0;
    const list = useSaver ? saver : files;
    const pages = list.filter((name) => typeof name === "string" && name).map((name) => ({
      url: `${baseUrl}/${useSaver ? "data-saver" : "data"}/${hash}/${name}`,
    }));
    return { pages, trace: [{ provider: "mangadex", step: "pages", status: pages.length ? "ok" : "empty", note: `${pages.length} page(s)` }] };
  }

  return { name: "mangadex", findChapters, pagesOf, ratingsOf };
}
