import Link from "@/components/link";
import { facets as getFacets, type Facets } from "@/catalog";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

/** Every genre and every tag group of the catalog. null: the catalog does not answer. */
export const loadTags = (site: Site): Promise<Facets | null> => getFacets(site).catch(() => null);

export function TagsView({ site, data: facets }: { site: Site; data: Facets | null }) {
  const t = wordsFor(site.language);
  const m = myWords(site.language);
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
