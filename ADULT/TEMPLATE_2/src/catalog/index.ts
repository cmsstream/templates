import "@/lib/server-only";
import { isHidden, type Site } from "@/kit/cms";
import type { Facets, Page, Query, Title } from "./types";
import * as adultembed from "./adultembed";
import * as pornapi from "./pornapi";
import { CatalogDown } from "./http";

// Two sources, one catalog: each page has 12 videos of AdultEmbed and 12 of PornAPI, one after the other. When one source does not
// answer (or its quota is used), the other one fills the page alone.
const sameName = (name: string) => name.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, "");
async function ask(_site: Site, query: Query): Promise<Page<Title>> {
  const found = await Promise.allSettled([adultembed.list(query), pornapi.list(query)]);
  const pages = found.flatMap((x) => (x.status === "fulfilled" ? [x.value] : []));
  if (!pages.length) throw (found[0] as PromiseRejectedResult).reason;
  const mixed = Array.from({ length: Math.max(...pages.map((p) => p.items.length)) }, (_, i) => pages.flatMap((p) => p.items[i] ?? [])).flat();
  const seen = new Set<string>(); // the same video can be in the two sources
  const items = mixed.filter((t) => { const key = sameName(t.name) || t.id; return !seen.has(key) && !!seen.add(key); });
  const totals = pages.flatMap((p) => p.total ?? []);
  return { items, page: query.page ?? 1, hasNext: pages.some((p) => p.hasNext), total: totals.length ? totals.reduce((a, b) => a + b, 0) : null };
}

async function one(_site: Site, id: string): Promise<adultembed.VideoDetails | null> {
  if (!pornapi.isMine(id)) return adultembed.details(id);
  const found = await pornapi.details(id);
  if (!found) return null;
  const slug = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  // The same performer, else the same tags ("1080p" and "60fps" say nothing about a video).
  const near = async (query: Query) => (await adultembed.list({ ...query, sort: "popular" }).catch(() => null))?.items ?? [];
  let similar = found.people.length ? await near({ person: found.people[0].id }) : [];
  const tags = found.tags.map(slug).filter((tag) => /^[a-z]/.test(tag)).slice(0, 3);
  if (!similar.length && tags.length) similar = await near({ tags });
  return { ...found, recommended: similar.filter((t) => sameName(t.name) !== sameName(found.name)) };
}

/** A channel or a performer: AdultEmbed (with pictures), or only a name when PornAPI alone has it. */
const entity = (kind: "maker" | "person", first: (id: string) => Promise<adultembed.Channel | null>) => async (id: string): Promise<adultembed.Channel | null> => {
  const found = await first(id).catch(() => undefined);
  if (found) return found;
  const other = await pornapi.nameOf(kind, id).catch(() => undefined);
  if (other) return { ...other, image: "", text: "" };
  if (found === undefined) throw new CatalogDown("no answer");
  return null;
};
export const channel = entity("maker", adultembed.site), performer = entity("person", adultembed.performer);
export const facets = (_site: Site): Promise<Facets> => adultembed.facets();
export { performers, sites as channels, type Channel, type VideoDetails } from "./adultembed";

export * from "./types";
export { CatalogDown } from "./http";

/** The address of a title in this website. */
export const pathOf = (title: Pick<Title, "id">) => `/title/${title.id}`;

const visible = (site: Site, t: Title) => !isHidden(site, t.catalog, t.catalogId);

/** The titles for this website, without the titles that the admin hid. Throws CatalogDown. */
export async function list(site: Site, query: Query = {}): Promise<Page<Title>> {
  const page = await ask(site, query);
  return { ...page, items: page.items.filter((t) => visible(site, t)) };
}

/** One title, or null (unknown or hidden: use notFound()). Throws CatalogDown. */
export async function details(site: Site, id: string): Promise<adultembed.VideoDetails | null> {
  const found = await one(site, id);
  if (!found || !visible(site, found)) return null;
  return {
    ...found, related: found.related.filter((t) => visible(site, t)), recommended: found.recommended.filter((t) => visible(site, t)),
  };
}
