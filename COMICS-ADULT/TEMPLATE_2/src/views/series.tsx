import { facets, list, publishers, type Facets, type Page, type Publisher, type Title } from "@/catalog";
import { Chips, FilterSheet, SortMenu } from "@/components/lib/filters";
import { Pager } from "@/components/lib/pager";
import { PosterCard } from "@/components/lib/poster";
import { Down, Empty } from "@/components/lib/state";
import { Toolbar } from "@/components/lib/toolbar";
import { ViewControls } from "@/components/lib/view-controls";
import type { Site } from "@/kit/cms";
import { listParams, type ListParams, type SP } from "@/lib/params";
import { siteWords } from "@/lib/site-words";

/** The data of a list of series (/series, a library, /search). In a library the publisher is fixed by the address. */
export async function loadSeries(site: Site, sp: SP, fixedMaker = "") {
  const filters: Facets = await facets(site);
  const p: ListParams = listParams(sp, filters.sorts, fixedMaker);
  const [page, all]: [Page<Title> | null, Publisher[]] = await Promise.all([
    list(site, { q: p.q, maker: p.maker, sort: p.sort, page: p.page, perPage: p.per }).catch(() => null),
    publishers().catch(() => []),
  ]);
  return { filters, p, page, all };
}
export type SeriesData = Awaited<ReturnType<typeof loadSeries>>;

/** A list of series with toolbar, filter drawer, chips, pages on top and at the bottom. Used by /series and a library. */
export function SeriesView({ site, data, path, heading, back, fixedMaker = "", extra = {}, tabs, before, sectionTitle }: {
  site: Site; data: SeriesData; path: string; heading: string; back?: { href: string; label: string }; fixedMaker?: string;
  extra?: Record<string, string>; tabs?: React.ReactNode;
  /** Search page: a function that gets the publishers and returns a section shown before the series, and a title for the series section. */
  before?: (all: Publisher[]) => React.ReactNode; sectionTitle?: string;
}) {
  const { t, w, lang } = siteWords(site);
  const { filters, p, page, all } = data;
  // In a library the publisher is fixed by the address: the controls do not repeat it in the parameters.
  const view: ListParams = fixedMaker ? { ...p, maker: "" } : p;
  const defaultSort = filters.sorts[0];
  const active = (p.q ? 1 : 0) + (!fixedMaker && p.maker ? 1 : 0) + (p.sort !== defaultSort ? 1 : 0);
  const pager = page && (
    <Pager path={path} params={{ ...extra, q: p.q, maker: fixedMaker ? "" : p.maker, sort: p.sort === defaultSort ? "" : p.sort, per: p.per === 36 ? "" : p.per }}
      page={p.page} total={page.total} per={p.per} hasNext={page.hasNext} t={t} w={w} lang={lang} />
  );
  return (
    <>
      <Toolbar t={t} w={w} lang={lang} title={heading} count={page?.total ?? null} back={back} query={p.q}>
        {filters.sorts.length > 1 && <SortMenu path={path} current={view} extra={extra} sorts={filters.sorts} t={t} w={w} />}
        <FilterSheet path={path} current={view} extra={extra} sorts={filters.sorts} text={filters.supports.includes("q")}
          publishers={!fixedMaker && filters.supports.includes("maker") ? all : undefined} t={t} w={w} activeCount={active} />
        <ViewControls w={w} />
      </Toolbar>
      {tabs}
      <div className="lb-page">
        <Chips path={path} current={view} extra={extra} publisherName={all.find((x) => x.id === p.maker)?.name} defaultSort={defaultSort} t={t} w={w} />
        {before?.(all)}
        {!page && <Down text={t.noCatalog} retry={t.retry} href={path} />}
        {page && page.items.length === 0 && <Empty text={t.nothing} action={{ href: path, label: t.reset }} />}
        {page && page.items.length > 0 && (
          <section aria-labelledby={sectionTitle ? "series-section" : undefined} className="lb-section">
            {sectionTitle && <h2 id="series-section" className="lb-section-title">{sectionTitle}</h2>}
            {pager}
            <ul className="lb-grid">
              {page.items.map((title, i) => <li key={title.id}><PosterCard title={title} w={w} eager={i < 6} /></li>)}
            </ul>
            {pager}
          </section>
        )}
      </div>
    </>
  );
}
