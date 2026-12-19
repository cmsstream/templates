import "@/lib/server-only";
import { isHidden, type Site } from "@/kit/cms";
import type { Details, Facets, Page, Query, Title } from "./types";
import * as tmdb from "./tmdb";

const ask = (site: Site, query: Query) => tmdb.list(site.language, query);
const one = (site: Site, id: string) => tmdb.details(site.language, id);
export const facets = (site: Site): Promise<Facets & { tvGenres: { id: string; name: string }[] }> => tmdb.facets(site.language);
export const season = (site: Site, id: string, number: number) => tmdb.season(site.language, id, number);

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
export async function details(site: Site, id: string): Promise<Details | null> {
  const found = await one(site, id);
  if (!found || !visible(site, found)) return null;
  return {
    ...found, related: found.related.filter((t) => visible(site, t)), recommended: found.recommended.filter((t) => visible(site, t)),
  };
}
