import type { Metadata } from "next";
import Link from "next/link";
import { facets } from "@/catalog";
import { CategoryTile } from "@/components/cards";
import { Unavailable } from "@/components/states";
import { getSite } from "@/kit/cms";
import { count, letterOf } from "@/lib/format";
import { fill, textFor } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: textFor((await getSite()).language).categories, alternates: { canonical: "/categories" } };
}

export default async function Categories() {
  const site = await getSite();
  const t = textFor(site.language);
  const fac = await facets(site).catch(() => null);
  const groups = new Map<string, { id: string; name: string; group: string }[]>();
  for (const tag of [...(fac?.tags ?? [])].sort((a, b) => a.name.localeCompare(b.name, site.language))) {
    const letter = letterOf(tag.name);
    groups.set(letter, [...(groups.get(letter) ?? []), tag]);
  }
  const letters = [...groups.keys()].sort((a, b) => (a === "#" ? -1 : b === "#" ? 1 : a.localeCompare(b)));
  return (
    <>
      <div className="mb-3 flex flex-wrap items-baseline gap-x-3">
        <h1 className="text-xl font-extrabold md:text-2xl">{t.categories}</h1>
        {fac && <span className="text-sm font-semibold text-muted-foreground">{fill(t.resultsCount, { n: count(fac.tags.length, site.language) })}</span>}
      </div>
      {!fac ? (
        <Unavailable t={t} retry="/categories" />
      ) : (
        <>
          <nav aria-label={t.jumpToLetter} className="sticky top-0 z-20 -mx-3 mb-4 border-b border-border bg-background/95 px-3 py-1.5 backdrop-blur sm:-mx-4 sm:px-4 lg:top-[6.5rem] lg:-mx-5 lg:px-5">
            <ul className="a1-scroll flex gap-1.5 overflow-x-auto">
              {letters.map((l) => (
                <li key={l} className="shrink-0">
                  <a href={`#letter-${l === "#" ? "other" : l}`} className="inline-flex min-h-9 min-w-9 items-center justify-center rounded-full border border-border bg-secondary px-2 text-xs font-bold hover:border-[var(--brand)]">{l}</a>
                </li>
              ))}
            </ul>
          </nav>
          <div className="grid gap-6">
            {letters.map((l) => (
              <section key={l} id={`letter-${l === "#" ? "other" : l}`} className="scroll-mt-28">
                <h2 className="mb-2 flex items-center gap-2 text-lg font-extrabold">
                  <span className="grid size-8 place-items-center rounded-[var(--r)] bg-primary text-primary-foreground">{l}</span>
                </h2>
                <ul className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 2xl:grid-cols-8">
                  {groups.get(l)!.map((tag) => <li key={tag.id} className="min-w-0"><CategoryTile tag={tag} sub={tag.group || undefined} /></li>)}
                </ul>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
