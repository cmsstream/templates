import "@/lib/server-only";
import { isHidden, type Site } from "@/kit/cms";
import type { Facets, Page, Query, Title } from "./types";
import * as adultembed from "./adultembed";

const ask = (_site: Site, query: Query) => adultembed.list(query);
const one = (_site: Site, id: string) => adultembed.details(id);
export const facets = (_site: Site): Promise<Facets> => adultembed.facets();
export { performer, performers, site as channel, sites as channels, type Channel, type VideoDetails } from "./adultembed";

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
