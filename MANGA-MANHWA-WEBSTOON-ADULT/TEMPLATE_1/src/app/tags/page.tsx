import type { Metadata } from "next";
import Link from "next/link";
import { facets } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { part, searchHref } from "@/lib/format";
import { myWords } from "@/lib/words";

type Props = { searchParams: Promise<{ sort?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).tags, alternates: { canonical: "/tags" } };
}

type Tag = { id: string; name: string; group: string };

function Pills({ tags, showGroup }: { tags: Tag[]; showGroup: boolean }) {
  return (
    <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
      {tags.map((tag) => (
        <li key={tag.id}>
          <Link href={searchHref(part("tag", tag.name))} className="pill">
            <span dir="auto">{tag.name}</span>
            {showGroup && tag.group ? <span className="text-muted-foreground">{tag.group}</span> : null}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default async function Tags({ searchParams }: Props) {
  const { sort } = await searchParams;
  const site = await getSite();
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const filters = await facets(site).catch(() => null);
  if (!filters) {
    return (
      <div className="wrap py-10 text-center">
        <h1 className="text-xl font-bold">{w.tags}</h1>
        <p className="mt-3 text-muted-foreground">{t.noCatalog}</p>
        <Link href="/tags" className="btn mt-4">{t.retry}</Link>
      </div>
    );
  }
  const byGroup = sort === "group";
  const collator = new Intl.Collator(site.language, { sensitivity: "base" });
  const sorted = [...filters.tags].sort((a, b) => collator.compare(a.name, b.name));
  // Blocks: the first letter, or the group of the tag.
  const blocks = new Map<string, Tag[]>();
  for (const tag of sorted) {
    const key = byGroup ? tag.group || "—" : (tag.name.trim().charAt(0).toLocaleUpperCase(site.language) || "#");
    blocks.set(key, [...(blocks.get(key) ?? []), tag]);
  }
  const keys = [...blocks.keys()].sort((a, b) => collator.compare(a, b));
  return (
    <div className="wrap py-4">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="me-auto text-lg font-bold">{w.tags}</h1>
        <div className="joined" role="group" aria-label={t.sort}>
          <Link href="/tags" aria-current={byGroup ? undefined : "true"}>{w.sortAZ}</Link>
          <Link href="/tags?sort=group" aria-current={byGroup ? "true" : undefined}>{w.sortGroup}</Link>
        </div>
      </div>
      <p className="mt-1 text-sm text-muted-foreground">{w.tagsIntro}</p>

      {filters.genres.length > 0 && (
        <section className="mt-5" aria-labelledby="genres">
          <h2 id="genres" className="section-head">{w.genresLabel}</h2>
          <ul className="m-0 flex list-none flex-wrap gap-1.5 p-0">
            {filters.genres.map((g) => (
              <li key={g.id}><Link href={searchHref(part("genre", g.name))} className="pill"><span dir="auto">{g.name}</span></Link></li>
            ))}
          </ul>
        </section>
      )}

      {!byGroup && keys.length > 1 && (
        <nav aria-label={w.sortAZ} className="mt-5 flex flex-wrap gap-x-0.5 border-t border-border pt-3">
          {keys.map((k) => <a key={k} href={`#b-${encodeURIComponent(k)}`} className="link-quiet inline-grid min-h-8 min-w-8 place-items-center text-sm">{k}</a>)}
        </nav>
      )}
      <div className="mt-3 space-y-5">
        {keys.map((k) => (
          <section key={k} id={`b-${encodeURIComponent(k)}`} aria-labelledby={`h-${encodeURIComponent(k)}`} className="scroll-mt-3">
            <h2 id={`h-${encodeURIComponent(k)}`} className="section-head border-b border-border pb-1">{k}</h2>
            <Pills tags={blocks.get(k)!} showGroup={!byGroup} />
          </section>
        ))}
      </div>
    </div>
  );
}
