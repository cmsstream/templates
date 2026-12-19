import { facets, list, publishers, type Facets, type Page, type Publisher, type Title } from "@/catalog";
import { context } from "@/lib/context";
import { listParams, type ListParams, type SP } from "@/lib/params";
import { Chips, FilterSheet, SortMenu } from "./filters";
import { Pager } from "./pager";
import { PosterCard } from "./poster";
import { Down, Empty } from "./state";
import { Toolbar } from "./toolbar";
import { ViewControls } from "./view-controls";

/** A list of series with toolbar, filter drawer, chips, pages on top and at the bottom. Used by /series and a library. */
export async function SeriesView({ path, sp, heading, back, fixedMaker = "", extra = {}, tabs, before, sectionTitle }: {
  path: string; sp: SP; heading: string; back?: { href: string; label: string }; fixedMaker?: string;
  extra?: Record<string, string>; tabs?: React.ReactNode;
  /** Search page: a function that gets the publishers and returns a section shown before the series, and a title for the series section. */
  before?: (all: Publisher[]) => React.ReactNode; sectionTitle?: string;
}) {
  const { site, t, w, lang } = await context();
  const filters: Facets = await facets(site);
  const p: ListParams = listParams(sp, filters.sorts, fixedMaker);
  const [page, all]: [Page<Title> | null, Publisher[]] = await Promise.all([
    list(site, { q: p.q, maker: p.maker, sort: p.sort, page: p.page, perPage: p.per }).catch(() => null),
    publishers().catch(() => []),
  ]);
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
