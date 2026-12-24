// AniList for the Worker (ADR-002): the data of the SEO pages and the shared AniList cache of the browsers.
// One cache for all the visitors of all the websites of this Worker: most pages do not ask AniList again.

export const ANILIST = "https://graphql.anilist.co";
export const CATALOG_SECONDS = 6 * 3600;

export type Title = {
  id: number; title: { romaji?: string; english?: string }; description?: string | null;
  coverImage?: { extraLarge?: string; large?: string }; bannerImage?: string | null; genres?: string[];
  seasonYear?: number | null; season?: string | null; format?: string | null; episodes?: number | null;
  nextAiringEpisode?: { episode: number } | null; isAdult?: boolean;
};

/** 18+ on AniList, but shown as normal titles on the anime websites (the same list as src/lib/normal-titles.ts of ANIME). */
export const NORMAL_TITLES = [113425, 110270]; // Redo of Healer, Interspecies Reviewers

export type Cache = {
  match(key: string): Promise<Response | undefined>; put(key: string, value: Response): Promise<void>;
  old?(key: string): Promise<Response | undefined>; // with Redis (redis.ts): an old answer, when the catalog does not answer
  backup?(key: string, body: string): Promise<void>;
};

async function sha256(text: string) {
  const bytes = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text)));
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** A GraphQL answer of AniList, from the cache when possible. Only good answers (200, no errors) are kept. */
export async function cachedAniList(body: string, cache: Cache, ask: typeof fetch = fetch): Promise<Response> {
  const key = `https://anilist.cache/${await sha256(body)}`;
  const saved = await cache.match(key);
  if (saved) return saved;
  let answer: Response, text: string;
  try {
    answer = await ask(ANILIST, {
      method: "POST", body, headers: { "Content-Type": "application/json", Accept: "application/json" }, signal: AbortSignal.timeout(15_000),
    });
    text = await answer.text();
  } catch (error) {
    const old = await cache.old?.(key);
    if (old) return old;
    throw error;
  }
  const good = answer.status === 200 && !text.includes('"errors"');
  if (!good && answer.status !== 404 && answer.status !== 400) { // a limit or a problem of AniList, not "no such title"
    const old = await cache.old?.(key);
    if (old) return old;
  }
  const response = new Response(text, {
    status: answer.status,
    headers: { "Content-Type": "application/json", "Cache-Control": good ? `public, max-age=${CATALOG_SECONDS}` : "no-store" },
  });
  if (good) await cache.put(key, response.clone());
  return response;
}

/** The data of AniList; null: AniList says that the item does not exist; undefined: the catalog did not answer. */
async function query<T>(text: string, variables: Record<string, unknown>, cache: Cache, ask?: typeof fetch): Promise<T | null | undefined> {
  try {
    const answer = await cachedAniList(JSON.stringify({ query: text, variables }), cache, ask);
    if (answer.status === 404) return null;
    if (answer.status !== 200) return undefined;
    return ((await answer.json()) as { data?: T }).data ?? undefined;
  } catch {
    return undefined;
  }
}

const TITLE_FIELDS = `id title { romaji english } description(asHtml: false) coverImage { extraLarge large } bannerImage
  genres seasonYear season format episodes isAdult nextAiringEpisode { episode }`;

/** A title; null: it does not exist; undefined: the catalog did not answer (the page still shows). */
export async function titleOf(id: number, cache: Cache, ask?: typeof fetch): Promise<Title | null | undefined> {
  const data = await query<{ Media: Title | null }>(`query ($id: Int) { Media(id: $id, type: ANIME) { ${TITLE_FIELDS} } }`, { id }, cache, ask);
  return data === undefined ? undefined : data?.Media ?? null;
}

/** The most popular titles: the links of the home page and of the sitemap. */
export async function popular(page: number, perPage: number, adult: boolean, cache: Cache, ask?: typeof fetch): Promise<Title[]> {
  const data = await query<{ Page: { media: Title[] } }>(
    `query ($page: Int, $perPage: Int, $adult: Boolean) { Page(page: $page, perPage: $perPage) {
      media(type: ANIME, sort: [POPULARITY_DESC], isAdult: $adult) { id title { romaji english } } } }`,
    { page, perPage, adult }, cache, ask,
  );
  return data?.Page.media ?? [];
}

export const nameOf = (title: Pick<Title, "title">) => title.title.english || title.title.romaji || "";

/** Plain text of an AniList description (it has <br> and <i>). */
export const plain = (text?: string | null) =>
  (text ?? "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();
