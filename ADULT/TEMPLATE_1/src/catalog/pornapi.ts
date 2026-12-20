import "@/lib/server-only";
import type { VideoDetails } from "./adultembed";
import { CatalogDown, getJson, linkOf } from "./http";
import { isBlocked } from "./safety";
import { blank, emptyPage, plain, type Named, type Page, type Query, type Title } from "./types";

type Raw = any;
/** The IDs of this source in this website: pa-<number>. The plain numbers are the ones of AdultEmbed. */
const ID = /^pa-(\d{1,12})$/;
export const isMine = (id: string) => id.startsWith("pa-");

/** API link "pornapi": address https://pornapi.sbs/wp-json/video-library/v1, key = the API key. Documentation: https://pornapi.sbs/
 *  The free plan has 35,000 requests each month: ask only what a page shows (the Worker keeps the answers for hours). */
async function ask(path: string, params: Record<string, unknown> = {}): Promise<Raw> {
  const link = linkOf("pornapi");
  if (!link) throw new CatalogDown("no API link pornapi");
  const search = new URLSearchParams();
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== "") search.set(k, String(v));
  return getJson<Raw>(`${link.url}${path}${search.size ? `?${search}` : ""}`, { headers: { Authorization: `Bearer ${link.key}`, Accept: "application/json" } }, 3600);
}

const SLUG = /^[\w-]{1,80}$/;
/** Some names of this catalog are pieces of web pages: not shown. */
const named = (x: Raw): Named | null => (x?.name && x.name.length <= 60 && !/[{}<>]/.test(x.name) && SLUG.test(x.slug ?? "") ? { id: x.slug, name: plain(x.name) } : null);
/** The safety rule. Tags can be written like an address (barely-legal). */
const permitted = (v: Raw) => !isBlocked([v.title, v.description, v.channel?.name], (v.tags ?? []).map((t: string) => t.replace(/[-_]+/g, " ")));

function toTitle(v: Raw): Title {
  const name = plain(v.title), date = String(v.release_date ?? "").slice(0, 10), seconds = Number(v.duration_seconds) || 0;
  const cover = v.poster?.local_url ?? "";
  return {
    ...blank, id: `pa-${v.id}`, catalog: "pornapi", catalogId: String(v.id), kind: "SCENE", name, wide: true, adult: true, cover, banner: cover,
    text: plain(v.description).replace(`Full Length ${name}`, "").trim(), // most descriptions are only the title again
    date, year: date ? Number(date.slice(0, 4)) : null, minutes: seconds ? Math.max(1, Math.round(seconds / 60)) : null, tags: (v.tags ?? []).slice(0, 20),
    maker: named(v.channel), people: (v.actors ?? []).map(named).filter((p: Named | null) => !!p).map((p: Named) => ({ ...p, image: "", role: "" })),
  };
}

// No "shortest": the videos without a duration come first there.
const ORDERS: Record<string, [string, string]> = {
  newest: ["release_date", "desc"], oldest: ["release_date", "asc"], popular: ["views", "desc"], updated: ["updated", "desc"], longest: ["duration", "desc"],
};

export async function list(query: Query): Promise<Page<Title>> {
  const page = Math.max(1, query.page ?? 1), q = query.q?.trim();
  const order = ORDERS[query.sort ?? (q ? "popular" : "newest")];
  if (!order || (q && isBlocked([q], []))) return emptyPage(page);
  const data = await ask("/videos", {
    q, page, per_page: query.perPage ?? 12, orderby: order[0], order: order[1], tag: query.tags?.join(","), channel: query.maker, actor: query.person,
  });
  return data ? { items: (data.items ?? []).filter(permitted).map(toTitle), page, hasNext: !!data.pagination?.has_next, total: data.pagination?.total ?? null } : emptyPage(page);
}

/** One video, without related videos: this API has none (index.ts asks AdultEmbed). */
export async function details(id: string): Promise<VideoDetails | null> {
  const number = id.match(ID)?.[1];
  const v = number ? await ask(`/videos/${number}`) : null;
  if (!v?.id || !permitted(v)) return null;
  const player = String(v.embed_url ?? "");
  return {
    ...toTitle(v), units: [], seasons: [], related: [], pictures: [], trailer: "", facts: [], recommended: [],
    player: player.startsWith("https://") ? player : "",
  };
}

/** A channel or an actor that only this catalog has: the name comes from its first videos (the same question as list()). */
export async function nameOf(kind: "maker" | "person", id: string): Promise<Named | null> {
  if (!SLUG.test(id)) return null;
  const { items } = await list({ [kind]: id, sort: "newest", page: 1 });
  const found = items.flatMap((t) => (kind === "maker" ? (t.maker ? [t.maker] : []) : t.people)).find((x) => x.id === id);
  return found && !isBlocked([found.name], []) ? { id, name: found.name } : null;
}
