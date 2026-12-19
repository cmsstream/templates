import type { Metadata } from "next";
import Link from "next/link";
import { facets as getFacets } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).tagsHeading };
}

/** Every genre and every tag group of the catalog, as one table. */
export default async function TagsPage() {
  const site = await getSite();
  const t = wordsFor(site.language);
  const m = myWords(site.language);
  const facets = await getFacets(site).catch(() => null);
  if (!facets) {
    return (
      <div className="eh-index">
        <h1 className="eh-h1">{m.tagsHeading}</h1>
        <div className="eh-box eh-pad eh-empty" role="status"><p>{t.noCatalog}</p>
          <Link href="/tags" className="eh-btn" prefetch={false}>{t.retry}</Link></div>
      </div>
    );
  }
  const groups = new Map<string, string[]>();
  for (const tag of facets.tags) groups.set(tag.group || m.unknownGroup, [...(groups.get(tag.group || m.unknownGroup) ?? []), tag.name]);
  const link = (kind: string, name: string) => (
    <Link key={name} className="eh-tag" prefetch={false} href={`/search?${kind}=${encodeURIComponent(name)}`}>{name}</Link>
  );
  return (
    <div className="eh-index">
      <h1 className="eh-h1">{m.tagsHeading}</h1>
      <div className="eh-box">
        <table className="eh-kv eh-tagtable">
          <tbody>
            <tr><th scope="row">{t.genres}</th><td>{facets.genres.map((g) => link("genres", g.name))}</td></tr>
            {[...groups.entries()].map(([group, names]) => (
              <tr key={group}><th scope="row">{group}</th><td>{names.map((n) => link("tags", n))}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
