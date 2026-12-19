// The reader. There is no page source yet: the stage gets an empty `pages` list and shows its honest empty state.
import { CatalogDown, details, type Details } from "@/catalog";
import { CatalogNotice } from "@/components/notice";
import { Reader } from "@/components/reader";
import { TrackTitle } from "@/components/track-title";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

/** The title and its chapter, or null (unknown title or chapter), or "down" (the catalog does not answer). */
export async function loadReader(site: Site, id: string, unitId: string) {
  const title: Details | null | "down" = await details(site, id).catch((error) => (error instanceof CatalogDown ? ("down" as const) : Promise.reject(error)));
  if (title === "down") return "down" as const;
  const unit = title?.units.find((u) => u.id === unitId);
  return title && unit ? { title, unit } : null;
}
export type ReaderData = Awaited<ReturnType<typeof loadReader>>;

export function ReaderDown({ site, href }: { site: Site; href: string }) {
  return <div className="p-4"><h1 className="sr-only" dir="auto">{site.name}</h1><CatalogNotice t={wordsFor(site.language)} href={href} /></div>;
}

/** found: not null and not "down". */
export function ReaderView({ found: { title, unit } }: { found: Exclude<ReaderData, null | "down"> }) {
  const pages: string[] = []; // a later task fills this list with the page pictures of a source
  return (
    <>
      <TrackTitle id={title.id} title={title.name} poster={title.cover} unit={unit.id} />
      <Reader id={title.id} title={title.name} chapter={unit.id} chapterName={unit.name}
        chapters={title.units.map((u) => ({ id: u.id, number: u.number }))} pages={pages} />
    </>
  );
}
