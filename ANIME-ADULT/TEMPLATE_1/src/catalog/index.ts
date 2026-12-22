import "@/lib/server-only";
import { isHidden, type Site } from "@/kit/cms";
import type { Details, Facets, Page, Query, Title } from "./types";
import * as anilist from "./anilist";
import { malFacts } from "./mal";
import { sourceEpisodes } from "./source-episodes";

const MODE = { type: "ANIME", adult: true } as const;
const ask = (_site: Site, query: Query) => anilist.list(MODE, query);
async function one(site: Site, id: string): Promise<Details | null> {
  const found = await anilist.details(MODE, id);
  if (!found) return null;
  let full = found;
  // AniList sometimes has episodes: null (a recent title): the provider gives the episode numbers of the sources.
  if (!found.units.length) {
    const numbers = await sourceEpisodes(site, id);
    if (numbers.length) {
      full = {
        ...found, count: numbers.length,
        units: numbers.map((number) => ({
          id: String(number), number: String(number), season: null, name: "", date: "",
          image: found.cover || found.banner || "", // no episode thumbnail: the cover of the title
          text: "", minutes: found.minutes, pages: null,
        })),
      };
    }
  }
  return { ...full, facts: [...full.facts, ...(await malFacts("anime", full.idMal))] };
}
export const facets = (_site: Site): Promise<Facets> => anilist.facets(MODE);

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
