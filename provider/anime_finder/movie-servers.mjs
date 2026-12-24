// The servers of movie_finder (4K, Orion, Nova, ...) for an anime episode. They come after the anime embeds (embeds.mjs)
// and before our direct streams. Only for a sure title: the same name and the same year on TMDB (tmdb.mjs of
// hentai_finder), season 1 or a film.
import { findOnTmdb } from "../hentai_finder/tmdb.mjs";
import { buildEmbeds } from "../movie_finder/embeds.mjs";
import { getMedia } from "./sources/core/anilist.js";

const ANIZIP = "https://api.ani.zip/mappings";

/** The names, the year and the format of an AniList title: from ani.zip, else from AniList (it limits the requests). */
export async function animeInfo(anilistId, fetchPage = fetch) {
  const map = await fetchPage(`${ANIZIP}?anilist_id=${anilistId}`, { signal: AbortSignal.timeout(5000) })
    .then((answer) => (answer.ok ? answer.json() : null)).catch(() => null);
  const names = [map?.titles?.en, map?.titles?.["x-jat"], map?.titles?.ja].filter(Boolean);
  const year = Number(String(map?.episodes?.["1"]?.airDate ?? "").slice(0, 4));
  const format = map?.mappings?.type;
  if (names.length && year && format) return { names: [...new Set(names)], year, format, episodes: Number(map.episodeCount) || null };
  const media = await getMedia(anilistId);
  return {
    names: [...new Set([media.title.english, media.title.romaji, media.title.native].filter(Boolean))],
    year: media.startDate?.year ?? media.seasonYear, format: media.format, episodes: media.episodes,
  };
}

/** The TMDB title of an AniList title, or null. */
export async function findMovieTitle(anilistId, { key, info = animeInfo, fetchPage = fetch }) {
  const http = {
    async get(_session, url, { headers, timeoutMs }) {
      const answer = await fetchPage(url, { headers, signal: AbortSignal.timeout(timeoutMs) });
      return { status: answer.status, text: await answer.text() };
    },
  };
  return findOnTmdb(await info(anilistId), http, key);
}

/** No language: the anime servers stay first in every language of the website. */
export function movieServers(found, episode) {
  if (!found) return [];
  const question = found.kind === "movie"
    ? episode === 1 && { kind: "movie", tmdbId: found.tmdbId }
    : episode <= found.episodes && { kind: "tv", tmdbId: found.tmdbId, season: 1, episode };
  return question ? buildEmbeds(question).map((embed) => ({ ...embed, language: "" })) : [];
}
