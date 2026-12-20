// The common shape of all the catalogs. The pages use only these types, never the raw answer of an API.
export type Named = { id: string; name: string };
export type Person = Named & { image: string; role: string };
export type Title = {
  id: string; // unique in this website, used in /title/<id>
  catalog: string; // anilist, tmdb, comicvine, adultembed, pornapi: for hidden titles and reports
  catalogId: string; // the ID in that catalog
  kind: string; // TV, MOVIE, MANGA, ONE_SHOT, SERIES, SCENE...
  name: string;
  otherNames: string[];
  cover: string; // poster (2:3), or the 16:9 picture when wide = true
  banner: string; // wide picture, can be empty
  logo: string; // title logo (TMDB details only), can be empty
  color: string; // main color of the cover, can be empty
  wide: boolean; // the cover is 16:9 (scenes)
  text: string; // plain text, no HTML
  year: number | null;
  date: string; // YYYY-MM-DD or ""
  status: string; // RELEASING, FINISHED, NOT_YET_RELEASED, HIATUS, CANCELLED or ""
  country: string; // JP, KR, CN, US... or ""
  genres: string[];
  tags: string[];
  score: number | null; // 0 to 100. null: the catalog has no score. Never invent one.
  popularity: number | null; // users or votes of the catalog, not visits of this website
  count: number | null; // episodes, chapters or issues
  minutes: number | null; // duration
  maker: Named | null; // studio, publisher, network or channel
  people: Person[]; // cast, characters, authors, performers
  adult: boolean;
};
/** One episode, chapter or issue. */
export type Unit = {
  id: string; number: string; season: number | null; name: string; date: string; image: string; text: string;
  minutes: number | null; pages: number | null;
};
export type Details = Title & {
  units: Unit[];
  seasons: { number: number; name: string; count: number }[];
  related: (Title & { relation: string })[];
  recommended: Title[];
  pictures: string[];
  trailer: string; // YouTube ID or ""
  facts: { key: string; value: string }[]; // extra facts (scores of other services, pages, price, volumes)
};
export type Page<T> = { items: T[]; page: number; hasNext: boolean; total: number | null };
export type Query = {
  q?: string; genres?: string[]; notGenres?: string[]; tags?: string[]; notTags?: string[]; kind?: string; status?: string;
  country?: string; year?: number; yearTo?: number; maker?: string; person?: string; minScore?: number;
  minMinutes?: number; maxMinutes?: number; sort?: string; page?: number; perPage?: number;
};
/** What the filters of this catalog really support. Show only these filters: no filter without an effect. */
export type Facets = {
  sorts: string[]; genres: Named[]; tags: (Named & { group: string })[]; kinds: string[]; statuses: string[];
  countries: string[]; supports: (keyof Query)[];
};

export const emptyPage = <T,>(page = 1): Page<T> => ({ items: [], page, hasNext: false, total: 0 });

const ENTITIES: Record<string, string> = {
  amp: "&", quot: '"', apos: "'", lt: "<", gt: ">", nbsp: " ", hellip: "…", ndash: "–", mdash: "—", lsquo: "‘", rsquo: "’", ldquo: "“", rdquo: "”",
  eacute: "é", egrave: "è", agrave: "à", ouml: "ö", uuml: "ü", auml: "ä", times: "×", middot: "·", bull: "•", trade: "™", copy: "©", reg: "®",
};
/** Plain text of a description with HTML: no tags, and the codes (&rdquo; &#8217;) become letters. */
export const plain = (text: unknown) =>
  String(text ?? "").replace(/<(br|\/p|\/div|\/li|\/h[1-6])\s*\/?>/gi, " ").replace(/<[^>]+>/g, "")
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (code, name: string) => {
      if (name[0] !== "#") return ENTITIES[name.toLowerCase()] ?? code;
      const n = name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1));
      return n > 31 && n <= 0x10ffff ? String.fromCodePoint(n) : " ";
    }).replace(/\s+/g, " ").trim();

export const blank: Omit<Title, "id" | "catalog" | "catalogId" | "name"> = {
  kind: "", otherNames: [], cover: "", banner: "", logo: "", color: "", wide: false, text: "", year: null, date: "", status: "",
  country: "", genres: [], tags: [], score: null, popularity: null, count: null, minutes: null, maker: null, people: [], adult: false,
};
