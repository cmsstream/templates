import "@/lib/server-only";
import { CatalogDown, getJson } from "./http";
import { isBlocked, tagIsBlocked } from "./safety";
import { blank, plain, type Details, type Facets, type Page, type Query, type Title } from "./types";

const ANILIST = process.env.ANILIST_TEST_URL || "https://graphql.anilist.co"; // the variable: only for local tests
type Raw = any;
export type Mode = { type: "ANIME" | "MANGA"; adult: boolean };

const FIELDS = `id idMal type title { romaji english native } synonyms coverImage { extraLarge large color } bannerImage
  description(asHtml: false) format status countryOfOrigin startDate { year month day } episodes chapters volumes duration
  genres tags { name rank isMediaSpoiler } averageScore popularity isAdult studios(isMain: true) { nodes { id name } }
  staff(perPage: 3, sort: RELEVANCE) { edges { role node { id name { full } image { large } } } }`;

async function ask(query: string, variables: Record<string, unknown>, seconds = 1800): Promise<Raw> {
  const body = JSON.stringify({ query: query.replace(/\s+/g, " "), variables });
  const answer = await getJson<Raw>(ANILIST, {
    method: "POST", body, headers: { "Content-Type": "application/json", Accept: "application/json" },
  }, seconds);
  if (answer && !answer.data) throw new CatalogDown("AniList errors");
  return answer?.data ?? null;
}

const two = (n?: number | null) => String(n ?? 1).padStart(2, "0");

function toTitle(m: Raw): Title {
  const d = m.startDate ?? {};
  const makers = (m.staff?.edges ?? []).filter((e: Raw) => m.type === "MANGA" || /director|creator/i.test(e.role));
  return {
    ...blank, id: String(m.id), catalog: "anilist", catalogId: String(m.id), kind: m.format ?? "",
    name: m.title?.english || m.title?.romaji || m.title?.native || "",
    otherNames: [m.title?.romaji, m.title?.native, ...(m.synonyms ?? [])].filter(Boolean),
    cover: m.coverImage?.extraLarge || m.coverImage?.large || "", banner: m.bannerImage ?? "", color: m.coverImage?.color ?? "",
    text: plain(m.description), year: d.year ?? null, date: d.year ? `${d.year}-${two(d.month)}-${two(d.day)}` : "",
    status: m.status ?? "", country: m.countryOfOrigin ?? "", genres: m.genres ?? [],
    tags: (m.tags ?? []).filter((t: Raw) => !t.isMediaSpoiler).sort((a: Raw, b: Raw) => b.rank - a.rank).map((t: Raw) => t.name),
    score: m.averageScore ?? null, popularity: m.popularity ?? null, count: m.episodes ?? m.chapters ?? null, minutes: m.duration ?? null,
    maker: m.studios?.nodes?.[0] ? { id: String(m.studios.nodes[0].id), name: m.studios.nodes[0].name } : null,
    people: makers.map((e: Raw) => ({ id: String(e.node.id), name: e.node.name.full, image: e.node.image?.large ?? "", role: e.role })),
    adult: !!m.isAdult,
  };
}

/** The raw tags include the spoiler tags: the safety rule looks at all of them. */
const permitted = (m: Raw, mode: Mode) => !!m && m.type === mode.type && !!m.isAdult === mode.adult && (!mode.adult
  || !isBlocked([m.title?.english, m.title?.romaji, ...(m.synonyms ?? []), plain(m.description)], (m.tags ?? []).map((t: Raw) => t.name)));

const SORTS: Record<string, string[]> = {
  trending: ["TRENDING_DESC", "POPULARITY_DESC"], popular: ["POPULARITY_DESC"], score: ["SCORE_DESC", "POPULARITY_DESC"],
  newest: ["START_DATE_DESC"], oldest: ["START_DATE"], updated: ["UPDATED_AT_DESC"], favorites: ["FAVOURITES_DESC"],
  az: ["TITLE_ROMAJI"], za: ["TITLE_ROMAJI_DESC"],
};

export async function list(mode: Mode, query: Query): Promise<Page<Title>> {
  const page = Math.max(1, query.page ?? 1), perPage = Math.min(50, query.perPage ?? 30);
  const v: Record<string, unknown> = { page, perPage, type: mode.type, adult: mode.adult };
  const last = query.yearTo ?? query.year;
  const uses: [string, string, string, unknown][] = [
    ["search", "String", "search", query.q?.trim() || undefined],
    ["genres", "[String]", "genre_in", query.genres],
    ["notGenres", "[String]", "genre_not_in", query.notGenres],
    ["tags", "[String]", "tag_in", query.tags],
    ["notTags", "[String]", "tag_not_in",
      [...(query.notTags ?? []), ...(mode.adult ? ["Loli", "Shota", "Primarily Child Cast", "Primarily Teen Cast", "School"] : [])]],
    ["format", "MediaFormat", "format", query.kind || undefined],
    ["status", "MediaStatus", "status", query.status || undefined],
    ["country", "CountryCode", "countryOfOrigin", query.country || undefined],
    ["from", "FuzzyDateInt", "startDate_greater", query.year ? (query.year - 1) * 10000 + 1231 : undefined],
    ["to", "FuzzyDateInt", "startDate_lesser", last ? (last + 1) * 10000 : undefined],
    ["score", "Int", "averageScore_greater", query.minScore || undefined],
    // The newest list shows released titles only.
    ["before", "[MediaStatus]", "status_not_in", query.sort === "newest" && !query.status ? ["NOT_YET_RELEASED"] : undefined],
  ];
  const used = uses.filter(([, , , value]) => value !== undefined && !(Array.isArray(value) && !value.length));
  for (const [name, , , value] of used) v[name] = value;
  v.sort = query.sort && SORTS[query.sort] ? SORTS[query.sort] : query.q ? ["SEARCH_MATCH"] : SORTS.trending;
  const data = await ask(
    `query ($page: Int, $perPage: Int, $type: MediaType, $adult: Boolean, $sort: [MediaSort]${used.map(([n, t]) => `, $${n}: ${t}`).join("")}) {
      Page(page: $page, perPage: $perPage) { pageInfo { hasNextPage } media(type: $type, isAdult: $adult, sort: $sort${
        used.map(([n, , field]) => `, ${field}: $${n}`).join("")}) { ${FIELDS} } } }`, v);
  const media: Raw[] = data?.Page?.media ?? [];
  return { items: media.filter((m) => permitted(m, mode)).map(toTitle), page, hasNext: !!data?.Page?.pageInfo?.hasNextPage, total: null };
}

export async function details(mode: Mode, id: string): Promise<(Details & { idMal: number | null }) | null> {
  if (!/^\d{1,9}$/.test(id)) return null;
  const data = await ask(`query ($id: Int) { Media(id: $id) { ${FIELDS} trailer { id site } streamingEpisodes { thumbnail }
    characters(perPage: 16, sort: [ROLE, RELEVANCE]) { edges { role node { id name { full } image { large } } } }
    relations { edges { relationType(version: 2) node { ${FIELDS} } } }
    recommendations(perPage: 14, sort: RATING_DESC) { nodes { mediaRecommendation { ${FIELDS} } } } } }`, { id: Number(id) });
  const m = data?.Media;
  if (!permitted(m, mode)) return null;
  const title = toTitle(m);
  const characters = (m.characters?.edges ?? []).map((e: Raw) => ({
    id: String(e.node.id), name: e.node.name.full, image: e.node.image?.large ?? "", role: e.role }));
  return {
    ...title, idMal: m.idMal ?? null, people: [...title.people, ...characters],
    units: Array.from({ length: Math.min(title.count ?? 0, 2000) }, (_, i) => ({
      id: String(i + 1), number: String(i + 1), season: null, name: "", date: "",
      // An episode without its own thumbnail shows the cover of the title.
      image: m.streamingEpisodes?.[i]?.thumbnail || title.cover || title.banner || "",
      text: "", minutes: title.minutes, pages: null })),
    seasons: [], pictures: [title.banner].filter(Boolean),
    related: (m.relations?.edges ?? []).filter((e: Raw) => permitted(e.node, mode)).map((e: Raw) => ({ ...toTitle(e.node), relation: e.relationType })),
    recommended: (m.recommendations?.nodes ?? []).map((n: Raw) => n.mediaRecommendation).filter((r: Raw) => permitted(r, mode)).map(toTitle),
    trailer: m.trailer?.site === "youtube" ? m.trailer.id : "",
    facts: m.volumes ? [{ key: "volumes", value: String(m.volumes) }] : [],
  };
}

export async function facets(mode: Mode): Promise<Facets> {
  const data = await ask("query { GenreCollection MediaTagCollection { name category isAdult isGeneralSpoiler } }", {}, 24 * 3600);
  const genres: string[] = (data?.GenreCollection ?? []).filter((g: string) => (mode.adult ? !tagIsBlocked(g) : g !== "Hentai"));
  const tags = (data?.MediaTagCollection ?? []).filter((t: Raw) => !t.isGeneralSpoiler && (mode.adult ? !tagIsBlocked(t.name) : !t.isAdult));
  return {
    sorts: Object.keys(SORTS), genres: genres.map((g) => ({ id: g, name: g })),
    tags: tags.map((t: Raw) => ({ id: t.name, name: t.name, group: t.category ?? "" })),
    kinds: mode.type === "ANIME" ? ["TV", "TV_SHORT", "MOVIE", "OVA", "ONA", "SPECIAL"] : ["MANGA", "ONE_SHOT", "NOVEL"],
    statuses: ["RELEASING", "FINISHED", "NOT_YET_RELEASED", "HIATUS", "CANCELLED"],
    countries: mode.type === "MANGA" ? ["JP", "KR", "CN", "TW"] : [],
    supports: ["q", "genres", "notGenres", "tags", "notTags", "kind", "status", "country", "year", "yearTo", "minScore", "sort", "page"],
  };
}
