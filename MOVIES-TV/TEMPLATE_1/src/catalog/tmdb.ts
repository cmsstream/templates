import "@/lib/server-only";
import { CatalogDown, getJson, linkOf } from "./http";
import { blank, emptyPage, plain, type Details, type Facets, type Page, type Person, type Query, type Title, type Unit } from "./types";

type Raw = any;
type Kind = "movie" | "tv";
const IMAGE = "https://image.tmdb.org/t/p/";
const picture = (path: string | null | undefined, size: string) => (path ? (path.startsWith("http") ? path : `${IMAGE}${size}${path}`) : "");

/** API link "tmdb": address https://api.themoviedb.org/3, key = the "API Read Access Token" of TMDB. */
async function ask(path: string, params: Record<string, unknown> = {}, seconds = 3600): Promise<Raw> {
  const link = linkOf("tmdb");
  if (!link) throw new CatalogDown("no API link tmdb");
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") search.set(k, String(v));
  return getJson<Raw>(`${link.url}${path}?${search}`, { headers: { Authorization: `Bearer ${link.key}`, Accept: "application/json" } }, seconds);
}

type Genres = Record<Kind, { id: number; name: string }[]>;
async function genreNames(language: string): Promise<Genres> {
  const [movie, tv] = await Promise.all(["movie", "tv"].map((k) => ask(`/genre/${k}/list`, { language }, 24 * 3600).catch(() => null)));
  return { movie: movie?.genres ?? [], tv: tv?.genres ?? [] };
}

function toTitle(r: Raw, kind: Kind, names: Genres): Title {
  const date = r.release_date || r.first_air_date || "";
  const name = r.title || r.name || "";
  return {
    ...blank, id: `${kind}-${r.id}`, catalog: "tmdb", catalogId: `${kind}-${r.id}`, kind: kind === "movie" ? "MOVIE" : "TV",
    name, otherNames: [r.original_title || r.original_name].filter((n) => n && n !== name),
    cover: picture(r.poster_path, "w500"), banner: picture(r.backdrop_path, "w1280"), text: plain(r.overview), date,
    year: date ? Number(date.slice(0, 4)) : null, country: r.origin_country?.[0] ?? "",
    genres: r.genres?.map((g: Raw) => g.name)
      ?? (r.genre_ids ?? []).map((id: number) => names[kind].find((g) => g.id === id)?.name).filter(Boolean),
    score: r.vote_count ? Math.round(r.vote_average * 10) : null, popularity: r.vote_count ?? null, adult: !!r.adult,
    count: r.number_of_episodes ?? null, minutes: r.runtime || r.episode_run_time?.[0] || null,
  };
}

const SORTS: Record<string, [string, string]> = { // [movie, tv]
  popular: ["popularity.desc", "popularity.desc"], score: ["vote_average.desc", "vote_average.desc"],
  newest: ["primary_release_date.desc", "first_air_date.desc"], oldest: ["primary_release_date.asc", "first_air_date.asc"],
  az: ["title.asc", "name.asc"], votes: ["vote_count.desc", "vote_count.desc"],
};

/** kind: MOVIE or TV. Without a kind: search and trending give both, the other lists give movies.
 * genres: the genre IDs of facets(). A text search ignores the other filters, except the kind (a limit of TMDB). */
export async function list(language: string, query: Query): Promise<Page<Title>> {
  const page = Math.min(500, Math.max(1, query.page ?? 1));
  const names = await genreNames(language);
  const only: Kind | null = query.kind === "TV" ? "tv" : query.kind === "MOVIE" ? "movie" : null;
  const filtered = !!(query.genres?.length || query.notGenres?.length || query.year || query.yearTo || query.country || query.minScore
    || query.person || query.maker || query.minMinutes || query.maxMinutes);
  let data: Raw;
  let kind: Kind | null = only;
  if (query.q?.trim()) {
    data = await ask(`/search/${only ?? "multi"}`, { query: query.q.trim(), page, language, include_adult: false });
  } else if (!filtered && (query.sort === "trending" || !query.sort)) {
    data = await ask(`/trending/${only ?? "all"}/week`, { page, language });
  } else {
    kind = only ?? "movie";
    const date = kind === "movie" ? "primary_release_date" : "first_air_date";
    const last = query.yearTo ?? query.year;
    data = await ask(`/discover/${kind}`, {
      page, language, include_adult: false, sort_by: (SORTS[query.sort ?? "popular"] ?? SORTS.popular)[kind === "movie" ? 0 : 1],
      with_genres: query.genres?.join(","), without_genres: query.notGenres?.join(","), with_origin_country: query.country,
      with_cast: kind === "movie" ? query.person : undefined, with_companies: kind === "movie" ? query.maker : undefined,
      with_networks: kind === "tv" ? query.maker : undefined,
      [`${date}.gte`]: query.year ? `${query.year}-01-01` : undefined,
      [`${date}.lte`]: last ? `${last}-12-31` : query.sort === "newest" ? new Date().toISOString().slice(0, 10) : undefined,
      "vote_average.gte": query.minScore ? query.minScore / 10 : undefined,
      "vote_count.gte": query.sort === "score" ? 300 : query.sort === "newest" ? 5 : undefined,
      "with_runtime.gte": query.minMinutes, "with_runtime.lte": query.maxMinutes,
    });
  }
  if (!data) return emptyPage(page);
  const items = (data.results as Raw[]).flatMap((r) => {
    const k = r.media_type ?? kind;
    return (k === "movie" || k === "tv") && !r.adult ? [toTitle(r, k, names)] : [];
  });
  return { items, page, hasNext: page < Math.min(500, data.total_pages ?? 1), total: data.total_results ?? null };
}

const person = (p: Raw, role = ""): Person => ({ id: String(p.id), name: p.name, image: picture(p.profile_path, "w185"), role: role || p.character || p.job || "" });
const STATUS: Record<string, string> = { Released: "FINISHED", Ended: "FINISHED", Canceled: "CANCELLED", "Returning Series": "RELEASING" };

export async function details(language: string, id: string): Promise<Details | null> {
  const [, kind, number] = id.match(/^(movie|tv)-(\d{1,9})$/) ?? [];
  if (!kind) return null;
  const r = await ask(`/${kind}/${number}`, {
    language, append_to_response: "credits,recommendations,videos,images,external_ids", include_image_language: `${language},en,null` });
  if (!r?.id || r.adult) return null;
  const names = await genreNames(language);
  const k = kind as Kind;
  const crew = (r.credits?.crew ?? []).filter((p: Raw) => ["Director", "Screenplay", "Writer"].includes(p.job));
  const seasons = (r.seasons ?? []).filter((s: Raw) => s.season_number > 0)
    .map((s: Raw) => ({ number: s.season_number, name: s.name, count: s.episode_count }));
  const company = r.networks?.[0] ?? r.production_companies?.[0];
  const video = (r.videos?.results ?? []).find((v: Raw) => v.site === "YouTube" && v.type === "Trailer");
  return {
    ...toTitle(r, k, names), status: STATUS[r.status] ?? "NOT_YET_RELEASED",
    logo: picture(r.images?.logos?.find((l: Raw) => !l.file_path.endsWith(".svg"))?.file_path, "w500"),
    maker: company ? { id: String(company.id), name: company.name } : null,
    people: [...(r.created_by ?? []).map((p: Raw) => person(p, "Creator")), ...crew.slice(0, 4).map((p: Raw) => person(p)),
      ...(r.credits?.cast ?? []).slice(0, 18).map((p: Raw) => person(p))],
    units: seasons[0] ? await season(language, id, seasons[0].number) : [], seasons,
    related: [], recommended: (r.recommendations?.results ?? []).filter((x: Raw) => !x.adult).map((x: Raw) => toTitle(x, k, names)),
    pictures: (r.images?.backdrops ?? []).slice(0, 12).map((b: Raw) => picture(b.file_path, "w1280")), trailer: video?.key ?? "",
    facts: [...(r.tagline ? [{ key: "tagline", value: r.tagline }] : []), ...(await omdbFacts(r.external_ids?.imdb_id))],
  };
}

/** The episodes of one season of a series. */
export async function season(language: string, id: string, number: number): Promise<Unit[]> {
  const tv = id.match(/^tv-(\d{1,9})$/)?.[1];
  const data = tv ? await ask(`/tv/${tv}/season/${number}`, { language }) : null;
  return (data?.episodes ?? []).map((e: Raw) => ({
    id: `${number}-${e.episode_number}`, number: String(e.episode_number), season: number, name: e.name ?? "", date: e.air_date ?? "",
    image: picture(e.still_path, "w500"), text: plain(e.overview), minutes: e.runtime ?? null, pages: null }));
}

/** API link "omdb": address https://www.omdbapi.com, key = the OMDb API key. The ratings of IMDb, Rotten Tomatoes... */
async function omdbFacts(imdb?: string) {
  const link = linkOf("omdb");
  if (!link?.key || !imdb) return [];
  const data = await getJson<Raw>(`${link.url}/?i=${imdb}&apikey=${encodeURIComponent(link.key)}`, {}, 24 * 3600, `omdb:${imdb}`).catch(() => null);
  return [...(data?.Ratings ?? []).map((x: Raw) => ({ key: x.Source as string, value: x.Value as string })),
    ...(data?.Rated && data.Rated !== "N/A" ? [{ key: "Rated", value: data.Rated as string }] : [])];
}

export async function facets(language: string): Promise<Facets & { tvGenres: { id: string; name: string }[] }> {
  const names = await genreNames(language);
  const clean = (l: { id: number; name: string }[]) => l.map((g) => ({ id: String(g.id), name: g.name }));
  return {
    sorts: ["trending", ...Object.keys(SORTS)], genres: clean(names.movie), tvGenres: clean(names.tv), tags: [], kinds: ["MOVIE", "TV"],
    statuses: [], countries: ["US", "GB", "FR", "KR", "JP", "IN", "ES", "DE", "IT", "TR", "SE", "DK", "BR", "MX"],
    supports: ["q", "genres", "notGenres", "kind", "country", "year", "yearTo", "minScore", "minMinutes", "maxMinutes", "person", "maker", "sort", "page"],
  };
}
