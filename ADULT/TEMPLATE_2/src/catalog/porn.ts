import "@/lib/server-only";
import { CatalogDown, getJson, linkOf } from "./http";
import { isBlocked, tagIsBlocked } from "./safety";
import { blank, plain, type Details, type Facets, type Named, type Page, type Query, type Title } from "./types";

// The porn_worker (CMS/core/porn_worker.js): one Worker for the catalog and the streams. The CMS deploys it at "Save and publish".
//   static build: the browser asks /_catalog/porn/... of its own domain, the Worker of the website calls the porn_worker
//   server build: the CMS writes PORN_API_URL and PORN_API_KEY in the variables of the program

/** One HLS playlist of a video, with all its qualities. */
export type Stream = { type: "hls"; url: string; codec: "av1" | "hevc" | "h264" };
export type VideoDetails = Details & { streams: Stream[] };

type Video = {
  id: string; title: string; original?: string; image: string; seconds: number; rating: number | null; date: string; tags: string[]; text: string;
  channel: (Named & { image: string }) | null; performers: (Named & { image: string })[]; streams?: Stream[]; related?: Video[];
};
type Entity = Named & { image: string; text: string };

async function ask<T>(path: string, params: Record<string, string | number | string[] | undefined> = {}, seconds = 1800): Promise<T | null> {
  const link = process.env.PORN_API_URL ? { url: process.env.PORN_API_URL.replace(/\/+$/, ""), key: process.env.PORN_API_KEY ?? "" } : linkOf("porn");
  if (!link) throw new CatalogDown("no porn_worker");
  const search = new URLSearchParams();
  for (const [name, value] of Object.entries(params)) {
    for (const one of Array.isArray(value) ? value : [value]) if (one !== undefined && one !== "") search.append(name, String(one));
  }
  return getJson<T | null>(`${link.url}${path}${search.size ? `?${search}` : ""}`, { headers: { "X-Porn-Key": link.key, Accept: "application/json" } }, seconds);
}

const toTitle = (v: Video): Title => ({
  ...blank, id: v.id, catalog: "porn", catalogId: v.id, kind: "SCENE", name: v.title, wide: true, adult: true, cover: v.image, banner: v.image,
  text: plain(v.text), date: v.date, year: v.date ? Number(v.date.slice(0, 4)) : null, score: v.rating,
  minutes: v.seconds ? Math.max(1, Math.round(v.seconds / 60)) : null, tags: v.tags.slice(0, 20),
  maker: v.channel, people: v.performers.map((p) => ({ id: p.id, name: p.name, image: p.image, role: "" })),
});
/** The safety rule. The porn_worker applies it too. */
const permitted = (v: Video) => !isBlocked([v.title, v.original, v.text], v.tags);
const titles = (list: Page<Video> | null, page: number): Page<Title> =>
  ({ items: (list?.items ?? []).filter(permitted).map(toTitle), page, hasNext: !!list?.hasNext, total: list?.total ?? null });

/** The sorts of all the lists of videos. */
export const SORTS = ["newest", "popular"];

const entityOf = (kind: "channels" | "performers", id: string, sort = "newest", page = 1) =>
  ask<Entity & { videos: Page<Video> }>(`/${kind}/${encodeURIComponent(id)}`, { sort, page });

/** tags: tag IDs of facets(); maker: a channel ID of sites(); person: a performer ID of performers(). */
export async function list(query: Query): Promise<Page<Title>> {
  const page = Math.max(1, query.page ?? 1);
  const entity = query.maker || query.person;
  if (entity) return titles((await entityOf(query.maker ? "channels" : "performers", entity, query.sort, page))?.videos ?? null, page);
  const sort = query.sort ?? (query.q ? "popular" : "newest");
  return titles(await ask<Page<Video>>("/videos", { q: query.q?.trim(), tag: query.tags, sort, page }), page);
}

/** One video with its streams: the two come in one answer. The links of the streams stop after some hours: kept 10 minutes. */
export async function details(id: string): Promise<VideoDetails | null> {
  if (!/^xh-[A-Za-z0-9]{1,20}$/.test(id)) return null;
  const v = await ask<Video>(`/videos/${id}`, {}, 600);
  if (!v || !permitted(v)) return null;
  return {
    ...toTitle(v), units: [], seasons: [], related: [], pictures: [], trailer: "", facts: [],
    recommended: (v.related ?? []).filter(permitted).map(toTitle), streams: v.streams ?? [],
  };
}

/** A channel, or a performer. */
export type Channel = Entity;
const directory = (kind: "channels" | "performers") => async (q = "", page = 1, letter = ""): Promise<Page<Channel>> => {
  const found = await ask<Page<Entity>>(`/${kind}`, { q, page, letter });
  return { items: (found?.items ?? []).filter((x) => !isBlocked([x.name], [])), page, hasNext: !!found?.hasNext, total: found?.total ?? null };
};
const one = (kind: "channels" | "performers") => async (id: string): Promise<Channel | null> => {
  const found = /^[\w-]{1,80}$/.test(id) ? await entityOf(kind, id) : null; // the same question as the first page of list()
  return found && !isBlocked([found.name], []) ? { id: found.id, name: found.name, image: found.image, text: plain(found.text) } : null;
};
export const sites = directory("channels"), performers = directory("performers");
export const site = one("channels"), performer = one("performers");

export async function facets(): Promise<Facets> {
  const found = await ask<{ items: Named[] }>("/tags", {}, 24 * 3600);
  return {
    sorts: SORTS, genres: [], kinds: [], statuses: [], countries: [],
    tags: (found?.items ?? []).filter((t) => !tagIsBlocked(t.name)).map((t) => ({ ...t, group: "" })),
    supports: ["q", "tags", "maker", "person", "sort", "page"],
  };
}
