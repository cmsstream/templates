import "@/lib/server-only";
import { isHidden, type Site } from "@/kit/cms";
import type { Details, Facets, Page, Query, Title } from "./types";
import * as anilist from "./anilist";
import * as mangabaka from "./mangabaka";
import { malFacts } from "./mal";
import { chaptersFor, pagesFor } from "./manga-provider";

const MODE = { type: "MANGA", adult: false } as const;
const langOf = (site: Site) => site.content_language ?? site.language;

async function anilistOne(site: Site, id: string): Promise<Details | null> {
  const found = await anilist.details(MODE, id);
  if (!found) return null;
  const [facts, units] = await Promise.all([
    malFacts("manga", found.idMal),
    chaptersFor(site, { anilist: id, mal: found.idMal ? String(found.idMal) : "", title: found.otherNames[0] || found.name }, langOf(site)),
  ]);
  return { ...found, facts: [...found.facts, ...facts], units: units.length ? units : found.units };
}

// MangaBaka is the catalog when its API link is present; AniList stays the fallback when it does not answer.
async function listPage(site: Site, query: Query): Promise<Page<Title>> {
  if (mangabaka.isOn()) {
    try {
      return await mangabaka.list(MODE, query);
    } catch {
      // fall back to AniList
    }
  }
  return anilist.list(MODE, query);
}

async function one(site: Site, id: string): Promise<Details | null> {
  if (mangabaka.isOn()) {
    try {
      const found = await mangabaka.details(MODE, id, langOf(site));
      if (!found) return null;
      const units = await chaptersFor(site, found.refs, langOf(site));
      return { ...found, units };
    } catch {
      // MangaBaka does not answer: AniList
    }
  }
  return anilistOne(site, id);
}

export const facets = async (site: Site): Promise<Facets> => {
  if (mangabaka.isOn()) {
    try {
      return await mangabaka.facets(MODE);
    } catch {
      // fall back to AniList
    }
  }
  return anilist.facets(MODE);
};
/** The page pictures of one chapter from the manga provider (MangaDex through the site Worker). */
export const pages = (_site: Site, _id: string, unitId: string): Promise<string[]> => pagesFor(unitId);

export * from "./types";
export { CatalogDown } from "./http";

/** The address of a title in this website. */
export const pathOf = (title: Pick<Title, "id">) => `/title/${title.id}`;

const visible = (site: Site, t: Title) => !isHidden(site, t.catalog, t.catalogId);

/** The titles for this website, without the titles that the admin hid. Throws CatalogDown. */
export async function list(site: Site, query: Query = {}): Promise<Page<Title>> {
  const page = await listPage(site, query);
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
