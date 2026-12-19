import type { Metadata } from "next";
import Link from "next/link";
import { characters, facets, list, publishers } from "@/catalog";
import { CharacterCard, Empty, Pager, SectionHead, SeriesRow } from "@/components/cards";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { href, numberText, pageOf } from "@/lib/format";
import { myWords } from "@/lib/words";

type Params = { q?: string; tab?: string; sort?: string; maker?: string; page?: string };

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const { q } = await searchParams;
  const t = wordsFor((await getSite()).language);
  return { title: q ? `${t.searchResultsFor} ${q.slice(0, 60)}` : t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: { searchParams: Promise<Params> }) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language), language = site.language;
  const p = await searchParams;
  const q = (p.q ?? "").trim().slice(0, 80);
  const tab = p.tab === "series" || p.tab === "characters" ? p.tab : "all";
  const page = pageOf(p.page);
  const filters = await facets(site).catch(() => null);
  const sorts = filters?.sorts ?? [];
  const sort = sorts.includes(p.sort ?? "") ? p.sort! : "updated";
  const wantSeries = tab !== "characters", wantHeroes = tab !== "series";
  const [series, heroes, pubs] = await Promise.all([
    wantSeries ? list(site, { q, sort, maker: p.maker, page: tab === "series" ? page : 1, perPage: tab === "series" ? 20 : 8 }).catch(() => null) : null,
    wantHeroes ? characters(q, tab === "characters" ? page : 1, tab === "characters" ? 24 : 12).catch(() => null) : null,
    wantSeries && filters?.supports.includes("maker") ? publishers(1).catch(() => []) : [],
  ]);
  const sortWord: Record<string, string> = {
    updated: t.sortRecentlyUpdated, newest: t.sortRecentlyAdded, az: t.sortNameAZ, za: w.sortNameZA, oldest: w.sortOldestAdded,
  };
  const keep = { q, sort: sort === "updated" ? undefined : sort, maker: p.maker };
  const tabHref = (name: string) => href("/search", { ...keep, tab: name === "all" ? undefined : name });
  const hrefFor = (n: number) => href("/search", { ...keep, tab: tab === "all" ? undefined : tab, page: n > 1 ? n : undefined });
  const down = tab === "series" ? !series : tab === "characters" ? !heroes : !series && !heroes;
  const total = series?.total ?? null;

  return (
    <>
      <section className="cx-dark cx-cut-b" aria-labelledby="search-title">
        <div className="cx-wrap cx-series-head">
          <h1 id="search-title" className="cx-display mb-4" style={{ fontSize: "clamp(2rem, 6vw, 3.6rem)", overflowWrap: "anywhere" }}>
            {q ? <>{t.searchResultsFor} <span style={{ color: "var(--cx-accent)" }}>{q}</span></> : t.search}
          </h1>
          <form action="/search" role="search" className="cx-form">
            <input className="cx-field grow" type="search" name="q" defaultValue={q} placeholder={t.searchPlaceholder} aria-label={t.searchFor} />
            {tab !== "all" && <input type="hidden" name="tab" value={tab} />}
            {wantSeries && pubs.length > 0 && (
              <select className="cx-field" name="maker" defaultValue={p.maker ?? ""} aria-label={w.publisher}>
                <option value="">{w.anyPublisher}</option>
                {pubs.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}
              </select>
            )}
            {wantSeries && sorts.length > 0 && (
              <select className="cx-field" name="sort" defaultValue={sort} aria-label={t.sort}>
                {sorts.map((s) => <option key={s} value={s}>{sortWord[s] ?? s}</option>)}
              </select>
            )}
            <button className="cx-btn">{t.find}</button>
          </form>
          <nav className="cx-tabs mt-4" aria-label={t.search}>
            <Link href={tabHref("all")} aria-current={tab === "all" ? "page" : undefined}>{w.tabAll}</Link>
            <Link href={tabHref("series")} aria-current={tab === "series" ? "page" : undefined}>
              {w.series}{total != null && <small>{numberText(total, language)}</small>}
            </Link>
            <Link href={tabHref("characters")} aria-current={tab === "characters" ? "page" : undefined}>{t.characters}</Link>
          </nav>
        </div>
      </section>

      <div className="cx-wrap cx-section">
        {down ? <Empty text={t.noCatalog} link={hrefFor(page)} label={t.retry} /> : (
          <>
            {wantSeries && series && (
              <section aria-label={w.series} className="mb-10">
                {tab === "all" && <SectionHead title={w.series} href={tabHref("series")} more={w.seeAll} level={2} />}
                {series.items.length > 0
                  ? <ul className="cx-rows">{series.items.map((s) => <SeriesRow key={s.id} title={s} language={language} w={w} />)}</ul>
                  : tab === "series" && <Empty text={t.nothing} link="/search?tab=series" label={t.reset} />}
              </section>
            )}
            {wantHeroes && heroes && (
              <section aria-label={t.characters}>
                {tab === "all" && heroes.length > 0 && <SectionHead title={t.characters} href={tabHref("characters")} more={w.seeAll} level={2} />}
                {heroes.length > 0
                  ? <ul className="cx-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))" }}>
                    {heroes.map((c) => <li key={c.id}><CharacterCard c={c} w={w} language={language} /></li>)}
                  </ul>
                  : tab === "characters" && <Empty text={w.noCharacters} link="/search?tab=characters" label={t.reset} />}
              </section>
            )}
            {tab === "all" && series?.items.length === 0 && (heroes?.length ?? 0) === 0 && <Empty text={t.nothing} link="/search" label={t.reset} />}
          </>
        )}
        {tab !== "all" && <Pager page={page} hasNext={tab === "series" ? !!series?.hasNext : (heroes?.length ?? 0) >= 24} hrefFor={hrefFor} previous={t.previous} next={t.next} />}
      </div>
    </>
  );
}
