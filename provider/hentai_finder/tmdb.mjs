// The TMDB title of an adult AniList title: the servers of movie_finder ask a TMDB id. Only a title with the same name
// (English, romaji or native) and the same year is taken; no such title, or more than one, gives no servers.
// Asked only with direct=0 (the player asks the sources of hentai_finder first).
const plainName = (name) => String(name ?? "").normalize("NFKC").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");

async function ask(http, key, path, params = {}) {
  const url = `https://api.themoviedb.org/3${path}?${new URLSearchParams(params)}`;
  const answer = await http.get("tmdb", url, { headers: { Authorization: `Bearer ${key}`, Accept: "application/json" }, timeoutMs: 8000 });
  if (answer.status !== 200) throw new Error(`tmdb HTTP ${answer.status}`);
  return JSON.parse(answer.text);
}

/** info: { names, year, format, episodes } of AniList -> { kind: "tv", tmdbId, episodes } | { kind: "movie", tmdbId } | null. */
export async function findOnTmdb(info, http, key) {
  const names = Array.isArray(info?.names) ? info.names : [];
  if (!key || !info?.year || !names.length) return null;
  const wanted = new Set(names.map(plainName).filter(Boolean));
  const single = info.format === "MOVIE" || info.episodes === 1;
  const kinds = info.format === "MOVIE" ? ["movie"] : single ? ["tv", "movie"] : ["tv"];
  for (const kind of kinds) {
    const pages = await Promise.all(names.map((query) => ask(http, key, `/search/${kind}`, { query, include_adult: "true" })));
    const ids = new Set();
    for (const item of pages.flatMap((page) => page?.results ?? [])) {
      const itemNames = kind === "tv" ? [item.name, item.original_name] : [item.title, item.original_title];
      const year = Number(String((kind === "tv" ? item.first_air_date : item.release_date) ?? "").slice(0, 4));
      if (year === info.year && itemNames.some((name) => wanted.has(plainName(name)))) ids.add(item.id);
    }
    if (ids.size > 1) return null;
    const [tmdbId] = ids;
    if (!tmdbId) continue;
    if (kind === "movie") return { kind, tmdbId };
    // The same first year: the title is season 1 of the show.
    const show = await ask(http, key, `/tv/${tmdbId}`);
    const season = (show?.seasons ?? []).find((item) => item.season_number === 1);
    return { kind, tmdbId, episodes: Number(season?.episode_count) || 0 };
  }
  return null;
}
