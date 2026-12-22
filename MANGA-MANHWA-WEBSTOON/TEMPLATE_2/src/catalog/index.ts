import "@/lib/server-only";
import { isHidden, type Site } from "@/kit/cms";
import type { Details, Facets, Page, Query, Title } from "./types";
import * as anilist from "./anilist";
import * as cmsManga from "./cms_manga_api";
import { malFacts } from "./mal";
import { chapters } from "./mangadex";

const MODE = { type: "MANGA", adult: false } as const;
// With the API link "cms_manga_api", all the data comes from it. Without it: AniList, MangaDex and MyAnimeList.
const ask = (_site: Site, query: Query) => (cmsManga.isOn() ? cmsManga.list(MODE, query) : anilist.list(MODE, query));
async function one(site: Site, id: string): Promise<Details | null> {
  if (cmsManga.isOn()) return cmsManga.details(MODE, id, (site.content_language ?? site.language));
  const found = await anilist.details(MODE, id);
  if (!found) return null;
  const names = [found.otherNames[0], found.name].filter(Boolean);
  const [facts, units] = await Promise.all([malFacts("manga", found.idMal), chapters(id, names, (site.content_language ?? site.language), MODE.adult)]);
  return { ...found, facts: [...found.facts, ...facts], units: units.length ? units : found.units };
}
export const facets = (_site: Site): Promise<Facets> => (cmsManga.isOn() ? cmsManga.facets(MODE) : anilist.facets(MODE));
/** The page pictures of one chapter. Empty: no source, or it does not answer (the reader says so). */
export const pages = (site: Site, id: string, unitId: string): Promise<string[]> =>
  (cmsManga.isOn() ? cmsManga.pages(id, unitId, (site.content_language ?? site.language)).then((all) => all.map((p) => p.src)).catch(() => []) : Promise.resolve([]));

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
