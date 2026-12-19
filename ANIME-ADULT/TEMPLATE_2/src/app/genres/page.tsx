import type { Metadata } from "next";
import { facets as loadFacets } from "@/catalog";
import { Frame } from "@/components/frame";
import { Crumbs, genreHref, Notice } from "@/components/ui";
import { context } from "@/lib/page";
import { href } from "@/lib/params";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await context();
  return { title: t.genres, alternates: { canonical: "/genres" } };
}

/** All genres, and the tags of the catalog by group (each tag opens the search with that tag). */
export default async function Genres() {
  const { site, t, w } = await context();
  const known = await loadFacets(site).catch(() => null);
  const groups = new Map<string, { id: string; name: string }[]>();
  for (const tag of known?.tags ?? []) groups.set(tag.group, [...(groups.get(tag.group) ?? []), tag]);
  return (
    <Frame>
      <Crumbs label={w.breadcrumb} items={[{ name: t.home, href: "/" }, { name: t.genres }]} />
      <h1 className="cb-h1">{t.genres}</h1>
      {!known ? (
        <Notice text={t.noCatalog} action={{ label: t.retry, href: "/genres" }} />
      ) : (
        <>
          <ul className="cb-genre-list cb-wide">
            {known.genres.map((g) => <li key={g.id}><a href={genreHref(g.id)} dir="auto">{g.name}</a></li>)}
          </ul>
          {groups.size > 0 && (
            <section aria-labelledby="tags-h">
              <h2 className="cb-h2" id="tags-h">{w.tags}</h2>
              <div className="grid gap-2">
                {[...groups].map(([group, tags]) => (
                  <details key={group} className="cb-form">
                    <summary className="flex min-h-11 cursor-pointer items-center justify-between gap-2 px-3 font-bold">
                      <span>{group || w.tags}</span><small className="font-normal text-muted-foreground">{tags.length}</small>
                    </summary>
                    <ul className="cb-chips p-3 pt-0">
                      {tags.map((tag) => <li key={tag.id}><a className="cb-chip" href={href("/search", { tag: [tag.id] })} dir="auto">{tag.name}</a></li>)}
                    </ul>
                  </details>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </Frame>
  );
}
