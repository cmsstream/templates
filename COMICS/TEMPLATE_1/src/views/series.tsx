import Link from "@/components/link";
import { facets, list, publishers, type Title } from "@/catalog";
import { Empty, PageBand, Pager, SeriesCard } from "@/components/cards";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { href, numberText, pageOf } from "@/lib/format";
import { fill, myWords } from "@/lib/words";

export type SeriesParams = { q?: string; sort?: string; maker?: string; page?: string };

export async function loadSeries(site: Site, p: SeriesParams) {
  const filters = await facets(site).catch(() => null);
  const sorts = filters?.sorts ?? [];
  const sort = sorts.includes(p.sort ?? "") ? p.sort! : "az";
  const page = pageOf(p.page);
  const q = (p.q ?? "").trim().slice(0, 80);
  const [found, pubs] = await Promise.all([
    list(site, { q, sort, maker: p.maker, page, perPage: 30 }).catch(() => null),
    filters?.supports.includes("maker") ? publishers(1).catch(() => []) : Promise.resolve([]),
  ]);
  return { sorts, sort, page, q, found, pubs, maker: p.maker };
}
export type SeriesData = Awaited<ReturnType<typeof loadSeries>>;

export function SeriesView({ site, data }: { site: Site; data: SeriesData }) {
  const t = wordsFor(site.language), w = myWords(site.language), language = site.language;
  const { sorts, sort, page, q, found, pubs } = data;
  const p = { maker: data.maker };
  const sortWord: Record<string, string> = {
    updated: t.sortRecentlyUpdated, newest: t.sortRecentlyAdded, az: t.sortNameAZ, za: w.sortNameZA, oldest: w.sortOldestAdded,
  };
  const mine = { q, sort, maker: p.maker };
  const hrefFor = (n: number) => href("/series", { ...mine, page: n > 1 ? n : undefined });

  // A-Z index: the series of this page grouped by their first letter (only when the order is by name).
  const byName = sort === "az" || sort === "za";
  const groups = new Map<string, Title[]>();
  if (byName) for (const s of found?.items ?? []) {
    const letter = (Array.from(s.name.trim())[0] ?? "#").toLocaleUpperCase(language);
    groups.set(/\p{L}/u.test(letter) ? letter : "#", [...(groups.get(/\p{L}/u.test(letter) ? letter : "#") ?? []), s]);
  }

  return (
    <>
      <PageBand kicker={found?.total != null ? fill(w.resultsCount, { n: numberText(found.total, language) }) : undefined} title={w.allSeries} text={w.menuSeriesDesc}>
        <form action="/series" role="search" className="cx-form">
          <input className="cx-field grow" type="search" name="q" defaultValue={q} placeholder={t.searchPlaceholder} aria-label={t.searchFor} />
          {pubs.length > 0 && (
            <select className="cx-field" name="maker" defaultValue={p.maker ?? ""} aria-label={w.publisher}>
              <option value="">{w.anyPublisher}</option>
              {pubs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
            </select>
          )}
          <input type="hidden" name="sort" value={sort} />
          <button className="cx-btn">{t.find}</button>
        </form>
        {byName && groups.size > 1 && (
          <ul className="cx-letters mt-4" aria-label="A-Z">
            {[...groups.keys()].map((l) => <li key={l}><a href={`#letter-${l === "#" ? "other" : l}`}>{l}</a></li>)}
          </ul>
        )}
      </PageBand>
      <div className="cx-wrap cx-section">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <span className="cx-display">{t.sort}</span>
          <ul className="cx-chips">
            {sorts.map((s) => (
              <li key={s}><Link href={href("/series", { q, sort: s, maker: p.maker })} aria-current={s === sort ? "true" : undefined}>{sortWord[s] ?? s}</Link></li>
            ))}
          </ul>
        </div>
        {!found ? <Empty text={t.noCatalog} link={hrefFor(page)} label={t.retry} />
          : found.items.length === 0 ? <Empty text={t.nothing} link="/series" label={t.reset} />
          : byName ? [...groups].map(([letter, items]) => (
            <section key={letter} aria-labelledby={`letter-${letter === "#" ? "other" : letter}`}>
              <h2 id={`letter-${letter === "#" ? "other" : letter}`} className="cx-letter cx-display">{letter}</h2>
              <ul className="cx-grid">{items.map((s) => <li key={s.id}><SeriesCard title={s} language={language} w={w} /></li>)}</ul>
            </section>
          ))
          : <ul className="cx-grid">{found.items.map((s) => <li key={s.id}><SeriesCard title={s} language={language} w={w} /></li>)}</ul>}
        <Pager page={page} hasNext={!!found?.hasNext} hrefFor={hrefFor} previous={t.previous} next={t.next} />
      </div>
    </>
  );
}
