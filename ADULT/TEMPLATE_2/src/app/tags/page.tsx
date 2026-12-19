import type { Metadata } from "next";
import { facets as askFacets } from "@/catalog";
import { DownNote, EmptyNote } from "@/components/states";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countText } from "@/lib/format";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).tags, alternates: { canonical: "/tags" } };
}

const letterOf = (name: string) => {
  const first = name.trim().charAt(0).toLocaleUpperCase();
  return /\p{L}/u.test(first) ? first : "#";
};

/** The long A-Z list of all tags, in columns, with letter anchors at the top. */
export default async function TagsPage() {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language);
  const facets = await askFacets(site).catch(() => null);
  const groups = new Map<string, { id: string; name: string }[]>();
  for (const tag of [...(facets?.tags ?? [])].sort((a, b) => a.name.localeCompare(b.name, site.language))) {
    const l = letterOf(tag.name);
    groups.set(l, [...(groups.get(l) ?? []), tag]);
  }
  const letters = [...groups.keys()].sort((a, b) => (a === "#" ? 1 : b === "#" ? -1 : a.localeCompare(b, site.language)));
  return (
    <>
      <div className="xv-bar">
        <h1 className="xv-h1">{w.tags}{facets ? <small>{countText(facets.tags.length, site.language)}</small> : null}</h1>
      </div>
      {!facets ? <DownNote t={t} href="/tags" /> : letters.length === 0 ? <EmptyNote t={t} w={w} /> : (
        <>
          <nav className="xv-letters" aria-label={w.letters}>
            {letters.map((l) => <a key={l} href={`#tag-${l === "#" ? "other" : l}`}>{l}</a>)}
          </nav>
          <div className="xv-az">
            {letters.map((l) => (
              <section key={l}>
                <h2 id={`tag-${l === "#" ? "other" : l}`}>{l}</h2>
                <ul>{groups.get(l)!.map((tag) => <li key={tag.id}><a href={`/search?tag=${tag.id}`} dir="auto">{tag.name}</a></li>)}</ul>
              </section>
            ))}
          </div>
        </>
      )}
    </>
  );
}
