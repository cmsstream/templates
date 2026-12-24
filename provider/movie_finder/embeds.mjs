// The embed registry of the movie finder: third-party players that play a title in an iframe on our page
// (embed-first: the video never passes through the Cloudflare Worker or the VPS). The video proxy Worker passes the
// URLs through; the player of the templates shows them in a dropdown ("Server") and falls back to our direct streams
// when they fail. Each host carries the country flag of the public lists (US, GB, FR, ES, ...) and, for the language
// variants, the language code (a French website picks its French server first).
//
// Patterns checked 2026-12-21 from the public watch pages of a Cineby-like site (movies, series, anime):
//   /movie/{tmdb}, /tv/{tmdb}/{season}/{episode} (some hosts ask the IMDb id)
//   anime: /anime/{anilistId}/{episode}-{sub|dub}   (AniList id, the same id as the anime templates)
// Each host: { id, name, rank, country, language?, build(question) → https url or "" }. question:
//   { kind: "movie", tmdbId } | { kind: "tv", tmdbId, season, episode } (imdbId optional)
//   | { kind: "anime", anilistId, episode, audio: "sub" | "dub" }
// Add a host: one entry in EMBEDS (the tests check that every URL is https and well formed).

const movie = (q) => q.kind === "movie";
const tv = (q) => q.kind === "tv";
const anime = (q) => q.kind === "anime";

/** One Nxsha language variant (/embed/movie/{tmdb}?lang=…&sub=…). */
const nxsha = (id, name, rank, country, lang, sub, language) => ({
  id, name, rank, country, language,
  build: (q) => movie(q)
    ? `https://nxsha.space/embed/movie/${q.tmdbId}?lang=${lang}&autoplay=true${sub ? `&sub=${lang}` : ""}`
    : tv(q) ? `https://nxsha.space/embed/tv/${q.tmdbId}/${q.season}/${q.episode}?lang=${lang}&autoplay=true${sub ? `&sub=${lang}` : ""}` : "",
});

/** The server name and URL of each embed, in the order of rank (high first). */
export const EMBEDS = [
  // --- Movies / TV: the hosts of the public lists (country = the flag shown in the menu) ---
  { id: "orion", name: "Orion", rank: 100, country: "US", build: (q) => movie(q)
      ? `https://vidsrc.sh/embed/movie/${q.tmdbId}?autoplay=1`
      : tv(q) ? `https://vidsrc.sh/embed/tv/${q.tmdbId}/${q.season}/${q.episode}?autoplay=1` : "" },
  { id: "nova", name: "Nova", rank: 98, country: "GB", build: (q) => movie(q)
      ? `https://vaplayer.ru/embed/movie/${q.tmdbId}?autoplay=true`
      : tv(q) ? `https://vaplayer.ru/embed/tv/${q.tmdbId}/${q.season}/${q.episode}?autoplay=true` : "" },
  { id: "vidrift", name: "4K", rank: 96, country: "GB", build: (q) => movie(q)
      ? `https://embed.vidrift.net/embed/movie/${q.tmdbId}?autoplay=true`
      : tv(q) ? `https://embed.vidrift.net/embed/tv/${q.tmdbId}/${q.season}/${q.episode}?autoplay=true` : "" },
  { id: "vidy", name: "Premium", rank: 94, country: "US", build: (q) => movie(q)
      ? `https://www.vidy.st/movie/${q.tmdbId}?color=DC2626&autoplay=true`
      : tv(q) ? `https://www.vidy.st/tv/${q.tmdbId}/${q.season}/${q.episode}?color=DC2626&nextEpisode=true&episodeSelector=true&autoplayNextEpisode=true&autoplay=true` : "" },
  { id: "vixsrc", name: "VixSrc", rank: 92, country: "GB", build: (q) => movie(q)
      ? `https://vixsrc.to/movie/${q.tmdbId}`
      : tv(q) ? `https://vixsrc.to/tv/${q.tmdbId}/${q.season}/${q.episode}` : "" },
  { id: "ythd", name: "Max", rank: 90, country: "US", build: (q) => movie(q)
      ? `https://ythd.org/embed/${q.tmdbId}`
      : tv(q) ? `https://ythd.org/embed/${q.tmdbId}/${q.season}-${q.episode}` : "" },
  { id: "vidspark", name: "Vidspark", rank: 88, country: "AU", build: (q) => movie(q)
      ? `https://vidnest.pro/movie/${q.tmdbId}?autoplay=true`
      : tv(q) ? `https://vidnest.pro/tv/${q.tmdbId}/${q.season}/${q.episode}?autoplay=true` : "" },
  { id: "vidfast", name: "Vidfast", rank: 86, country: "GB", build: (q) => movie(q)
      ? `https://vidfast.vc/movie/${q.tmdbId}?autoplay=true`
      : tv(q) ? `https://vidfast.vc/tv/${q.tmdbId}/${q.season}/${q.episode}?autoplay=true` : "" },
  { id: "nxsha", name: "Nxsha", rank: 84, country: "US", build: (q) => movie(q)
      ? `https://nxsha.space/embed/movie/${q.tmdbId}?lang=en&autoplay=true&sub=en`
      : tv(q) ? `https://nxsha.space/embed/tv/${q.tmdbId}/${q.season}/${q.episode}?lang=en&autoplay=true&sub=en` : "" },
  { id: "vidcore", name: "Vidcore", rank: 82, country: "GB", build: (q) => movie(q)
      ? `https://vidcore.net/movie/${q.tmdbId}?autoPlay=true&sub=en`
      : tv(q) ? `https://vidcore.net/tv/${q.tmdbId}/${q.season}/${q.episode}?autoPlay=true&sub=en` : "" },
  { id: "vidrock", name: "VidRock", rank: 80, country: "GB", build: (q) => movie(q)
      ? `https://vidrock.net/embed/movie/${q.tmdbId}?autoplay=true`
      : tv(q) ? `https://vidrock.net/embed/tv/${q.tmdbId}/${q.season}/${q.episode}?autoplay=true&nextbutton=false&1selector=false` : "" },
  { id: "primesrc", name: "Primesrc", rank: 78, country: "AU", build: (q) => {
      if (movie(q)) return q.imdbId ? `https://primesrc.me/embed/movie?imdb=${q.imdbId}` : "";
      return tv(q) ? `https://primesrc.me/embed/tv?tmdb=${q.tmdbId}&s=${q.season}&e=${q.episode}` : "";
    } },
  { id: "embed2", name: "2Embed", rank: 76, country: "AU", build: (q) => movie(q)
      ? `https://2embed.stream/embed/movie/${q.tmdbId}`
      : tv(q) ? `https://www.2embed.stream/embed/tv/${q.tmdbId}/${q.season}/${q.episode}` : "" },
  { id: "cinemaos", name: "Cinemaos", rank: 74, country: "US", build: (q) => movie(q)
      ? `https://cinemaos.tech/player/${q.tmdbId}`
      : tv(q) ? `https://cinemaos.tech/player/${q.tmdbId}/${q.season}/${q.episode}` : "" },
  { id: "vidlink", name: "Echo", rank: 72, country: "US", build: (q) => movie(q)
      ? `https://vidlink.pro/movie/${q.tmdbId}?primaryColor=white&secondaryColor=white&iconColor=white&title=false&poster=true&autoplay=true`
      : tv(q) ? `https://vidlink.pro/tv/${q.tmdbId}/${q.season}/${q.episode}?primaryColor=white&secondaryColor=white&iconColor=white&title=false&poster=true&autoplay=true` : "" },
  { id: "vidnest", name: "Vidnest", rank: 70, country: "GB", build: (q) => movie(q)
      ? `https://vidnest.fun/movie/${q.tmdbId}`
      : tv(q) ? `https://vidnest.fun/tv/${q.tmdbId}/${q.season}/${q.episode}` : "" },
  { id: "tongo", name: "Tongo", rank: 68, country: "US", build: (q) => movie(q)
      ? `https://www.NontonGo.win/embed/movie/${q.tmdbId}`
      : tv(q) ? `https://www.NontonGo.win/embed/tv/${q.tmdbId}/${q.season}/${q.episode}` : "" },
  { id: "mplay", name: "Mplay", rank: 66, country: "IN", build: (q) => movie(q)
      ? `https://rozgarlelo.modiplay.xyz/embed/tmdb/movie?id=${q.tmdbId}`
      : tv(q) ? `https://rozgarlelo.modiplay.xyz/embed/tmdb/tv?id=${q.tmdbId}&s=${q.season}&e=${q.episode}` : "" },
  { id: "xpass", name: "Xpass", rank: 64, country: "US", build: (q) => {
      if (movie(q)) return q.imdbId ? `https://play.xpass.top/e/movie/${q.imdbId}` : "";
      return tv(q) ? `https://play.xpass.top/e/tv/${q.tmdbId}/${q.season}/${q.episode}` : "";
    } },
  { id: "bravo", name: "Bravo", rank: 62, country: "GB", build: (q) => movie(q)
      ? `https://moviesapi.vip/movie/${q.tmdbId}`
      : tv(q) ? `https://moviesapi.vip/tv/${q.tmdbId}/${q.season}/${q.episode}` : "" },
  { id: "vidking", name: "Vidking", rank: 60, country: "US", build: (q) => movie(q)
      ? `https://www.vidking.net/embed/movie/${q.tmdbId}?autoplay=true`
      : tv(q) ? `https://www.vidking.net/embed/tv/${q.tmdbId}/${q.season}/${q.episode}?autoplay=true&episodeSelector=true` : "" },
  { id: "movies111", name: "111", rank: 58, country: "GB", build: (q) => movie(q)
      ? `https://111movies.net/movie/${q.tmdbId}`
      : tv(q) ? `https://111movies.net/tv/${q.tmdbId}/${q.season}/${q.episode}` : "" },
  { id: "jade", name: "Jade", rank: 56, country: "PT", build: (q) => movie(q)
      ? `https://superflixapi.lifestyle/filme/${q.tmdbId}`
      : tv(q) ? `https://superflixapi.lifestyle/serie/${q.tmdbId}/${q.season}/${q.episode}` : "" },
  { id: "frembed", name: "French", rank: 54, country: "FR", language: "fr", build: (q) => movie(q)
      ? `https://frembed.uno/embed/movie/${q.tmdbId}`
      : tv(q) ? `https://frembed.uno/embed/serie/${q.tmdbId}?sa=${q.season}&epi=${q.episode}` : "" },
  { id: "rive", name: "Rive", rank: 52, country: "GB", build: (q) => movie(q)
      ? `https://www.rivestream.app/embed?type=movie&id=${q.tmdbId}`
      : tv(q) ? `https://www.rivestream.app/embed?type=tv&id=${q.tmdbId}&s=${q.season}&e=${q.episode}` : "" },
  { id: "flicky", name: "Flicky", rank: 50, country: "IN", build: (q) => movie(q)
      ? `https://flicky.host/embed/movie/?id=${q.tmdbId}`
      : tv(q) ? `https://flicky.host/embed/tv/?id=${q.tmdbId}/${q.season}/${q.episode}` : "" },
  { id: "peachify", name: "Peachify", rank: 48, country: "US", build: (q) => movie(q)
      ? `https://peachify.top/embed/movie/${q.tmdbId}?autoplay=true&sub=English`
      : tv(q) ? `https://peachify.top/embed/tv/${q.tmdbId}/${q.season}/${q.episode}?autoplay=true&sub=English` : "" },
  // --- Language variants: the same host (Nxsha) in the languages of the templates; the site's language picks its own ---
  nxsha("nxsha-es", "Nxsha · Spanish", 46, "ES", "es", true, "es"),
  nxsha("nxsha-ar", "Nxsha · Arabic", 45, "SA", "ar", true, "ar"),
  nxsha("nxsha-fr", "Nxsha · French", 44, "FR", "fr", true, "fr"),
  nxsha("nxsha-de", "Nxsha · German", 43, "DE", "de", true, "de"),
  nxsha("nxsha-it", "Nxsha · Italian", 42, "IT", "it", true, "it"),
  nxsha("nxsha-pt", "Nxsha · Portuguese", 41, "PT", "pt", true, "pt"),
  nxsha("nxsha-ru", "Nxsha · Russian", 40, "RU", "ru", true, "ru"),
  nxsha("nxsha-pl", "Nxsha · Polish", 39, "PL", "pl", true, "pl"),
  nxsha("nxsha-tr", "Nxsha · Turkish", 38, "TR", "tr", true, "tr"),
  nxsha("nxsha-hi", "Nxsha · Hindi", 37, "IN", "hindi", false, "hi"),
  nxsha("nxsha-ja", "Nxsha · Japanese", 36, "JP", "ja", true, "ja"),
  nxsha("nxsha-th", "Nxsha · Thai", 35, "TH", "th", true, "th"),
  nxsha("nxsha-ta", "Nxsha · Tamil", 34, "IN", "tamil", false, "ta"),
  nxsha("nxsha-te", "Nxsha · Telugu", 33, "IN", "telugu", false, "te"),
  { id: "vixsrc-it", name: "VixSrc · Italy", rank: 32, country: "IT", language: "it", build: (q) => movie(q)
      ? `https://vixsrc.to/movie/${q.tmdbId}?lang=it`
      : tv(q) ? `https://vixsrc.to/tv/${q.tmdbId}/${q.season}/${q.episode}?lang=it` : "" },
  // --- Anime: AniList id (the id of the anime templates) ---
  { id: "anisrc", name: "AniSrc", rank: 100, country: "JP", build: (q) => anime(q)
      ? `https://anisrc.ru/embed/anime/${q.anilistId}/${q.episode}-${q.audio === "dub" ? "dub" : "sub"}?autoplay=1&autonext=0&ds_lang=en` : "" },
];

const whole = (value, max = 9) => Number.isInteger(value) && value > 0 && String(value).length <= max;

/** The question as numbers, or null when something is missing or out of range. */
export function normalizeQuestion(question) {
  const q = question && typeof question === "object" ? question : {};
  if (q.kind === "movie") {
    if (!whole(q.tmdbId)) return null;
    return { kind: "movie", tmdbId: q.tmdbId, ...(q.imdbId ? { imdbId: String(q.imdbId) } : {}) };
  }
  if (q.kind === "tv") {
    if (!whole(q.tmdbId) || !whole(q.season, 4) || !whole(q.episode, 5)) return null;
    return { kind: "tv", tmdbId: q.tmdbId, season: q.season, episode: q.episode, ...(q.imdbId ? { imdbId: String(q.imdbId) } : {}) };
  }
  if (q.kind === "anime") {
    if (!whole(q.anilistId) || !whole(q.episode, 5)) return null;
    return { kind: "anime", anilistId: q.anilistId, episode: q.episode, audio: q.audio === "dub" ? "dub" : "sub" };
  }
  return null;
}

/** The embeds for a question: [{ server, url, language, country }], https only, one for each address, in rank order. */
export function buildEmbeds(question, { limit = 60 } = {}) {
  const q = normalizeQuestion(question);
  if (!q) return [];
  const found = [];
  const seen = new Set();
  for (const host of [...EMBEDS].sort((a, b) => b.rank - a.rank)) {
    let url = "";
    try {
      url = host.build(q);
    } catch {
      url = "";
    }
    if (typeof url !== "string" || !url.startsWith("https://") || seen.has(url)) continue;
    seen.add(url);
    found.push({ server: host.name, url, language: host.language || "", country: host.country || "" });
    if (found.length >= limit) break;
  }
  return found;
}
