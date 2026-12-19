import type { Metadata } from "next";
import { list, pathOf } from "@/catalog";
import type { Title } from "@/catalog/types";
import { Frame } from "@/components/frame";
import { Mini } from "@/components/post";
import { Notice, Pager, SortBar } from "@/components/ui";
import { letterOf } from "@/lib/format";
import { context } from "@/lib/page";
import { href, pageOf, type Params } from "@/lib/params";

const BATCH = 3; // catalog pages of 50 titles that one page of the index reads together
const ALPHABET = [..."ABCDEFGHIJKLMNOPQRSTUVWXYZ", "#"];

export async function generateMetadata(): Promise<Metadata> {
  const { w } = await context();
  return { title: w.seriesList, alternates: { canonical: "/series" } };
}

/** The A to Z index: the catalog sorts by title, the page reads 150 titles and groups them by first letter. */
export default async function Series({ searchParams }: { searchParams: Promise<Params> }) {
  const c = await context();
  const { t, w, site, language } = c;
  const params = await searchParams;
  const page = pageOf(params);
  const sort = params.sort === "za" ? "za" : "az";
  const view = params.view === "posters" ? "posters" : "index";
  const batches = await Promise.all(
    Array.from({ length: BATCH }, (_, i) => list(site, { sort, page: (page - 1) * BATCH + i + 1, perPage: 50 }).catch(() => null)),
  );
  const answered = batches.filter((b) => b !== null);
  const base = { sort: sort === "za" ? "za" : undefined, view: view === "posters" ? "posters" : undefined };
  const here = (extra: Record<string, string | number | undefined>) => href("/series", { ...base, ...extra });

  const seen = new Set<string>();
  const items: Title[] = answered.flatMap((b) => b.items).filter((t2) => !seen.has(t2.id) && seen.add(t2.id));
  const collator = new Intl.Collator(language, { sensitivity: "base", numeric: true });
  items.sort((a, b) => (sort === "za" ? -1 : 1) * collator.compare(a.name, b.name));
  const groups = new Map<string, Title[]>();
  for (const title of items) groups.set(letterOf(title.name), [...(groups.get(letterOf(title.name)) ?? []), title]);
  const order = ALPHABET.filter((l) => groups.has(l));
  if (sort === "za") order.reverse();

  return (
    <Frame>
      <h1 className="cb-h1">{w.seriesList}</h1>
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <SortBar label={t.sort} current={sort} items={[
          { key: "az", label: w.sorts.az, href: href("/series", { view: base.view }) },
          { key: "za", label: w.sorts.za, href: href("/series", { sort: "za", view: base.view }) },
        ]} />
        <SortBar label={t.display} current={view} items={[
          { key: "index", label: w.viewIndex, href: href("/series", { sort: base.sort }) },
          { key: "posters", label: w.viewPosters, href: href("/series", { sort: base.sort, view: "posters" }) },
        ]} />
      </div>
      {answered.length === 0 ? (
        <Notice text={t.noCatalog} action={{ label: t.retry, href: here({ page: page > 1 ? page : undefined }) }} />
      ) : items.length === 0 ? (
        <Notice text={t.nothing} />
      ) : (
        <>
          <nav aria-label={w.seriesList}>
            <ul className="cb-letters">
              {ALPHABET.map((l) => (
                <li key={l} className="contents">
                  {groups.has(l) ? <a href={`#l-${l === "#" ? "other" : l}`}>{l === "#" ? w.otherLetter : l}</a> : <span aria-hidden="true">{l === "#" ? w.otherLetter : l}</span>}
                </li>
              ))}
            </ul>
          </nav>
          <p className="cb-lead text-sm">{w.lettersNote}</p>
          {order.map((l) => (
            <section key={l} className="cb-az" id={`l-${l === "#" ? "other" : l}`}>
              <h2>{l === "#" ? w.otherLetter : l}</h2>
              {view === "posters" ? (
                <ul className="cb-table-grid">
                  {groups.get(l)!.map((title) => <li key={title.id}><Mini title={title} /></li>)}
                </ul>
              ) : (
                <ul className="cb-az-list">
                  {groups.get(l)!.map((title) => (
                    <li key={title.id}>
                      <a href={pathOf(title)} title={title.name}>
                        <span dir="auto">{title.name}</span>
                        <span>{title.year ?? ""}</span>
                      </a>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
          <Pager page={page} hasNext={!!answered[answered.length - 1]?.hasNext} hrefFor={(n) => here({ page: n > 1 ? n : undefined })}
            previous={t.previousShort} next={t.nextShort} w={w} />
        </>
      )}
    </Frame>
  );
}
