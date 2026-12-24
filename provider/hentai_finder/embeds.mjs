// Embeds of the adult anime finder: the servers of movie_finder (4K, Orion, Nova, ...) for the title found on TMDB
// (tmdb.mjs). The player asks them with direct=0 and shows them after the direct streams of the sources.
import { buildEmbeds } from "../movie_finder/embeds.mjs";

/** found: the answer of findOnTmdb. An episode that TMDB does not have gives no servers. */
export function buildAdultEmbeds(question, found) {
  if (!found || question?.kind !== "anime_adult") return [];
  const { episode } = question;
  if (found.kind === "movie") return episode === 1 ? buildEmbeds({ kind: "movie", tmdbId: found.tmdbId }) : [];
  return episode <= found.episodes ? buildEmbeds({ kind: "tv", tmdbId: found.tmdbId, season: 1, episode }) : [];
}
