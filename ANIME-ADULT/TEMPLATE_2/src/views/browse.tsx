// A list page of the archive (a genre or a year): sort bar, release posts with month ribbons, pager.
// The data (load) and the markup (view) are used by the server pages and the static pages (ADR-002).
import { facets as loadFacets, list, type Page, type Query, type Title } from "@/catalog";
import { Frame } from "@/components/frame";
import { PostList } from "@/components/post";
import { Crumbs, Notice, Pager, SortBar } from "@/components/ui";
import type { Site } from "@/kit/cms";
import { ctxOf } from "@/lib/ctx";
import { FIRST_YEAR, href, pageOf, thisYear, type Params } from "@/lib/params";
import { fill, pick } from "@/lib/words";

const SORTS = ["newest", "trending", "popular", "score", "az"];

export type BrowseData = { page: number; sort: string; sorts: string[]; result: Page<Title> | null };

export async function loadBrowse(site: Site, filter: Query, params: Params): Promise<BrowseData> {
  const known = await loadFacets(site).catch(() => null);
  const sorts = SORTS.filter((s) => !known || known.sorts.includes(s));
  const asked = Array.isArray(params.sort) ? params.sort[0] : params.sort;
  const sort = asked && sorts.includes(asked) ? asked : "newest";
  const page = pageOf(params);
  const result = await list(site, { ...filter, sort, page, perPage: 12 }).catch(() => null);
  return { page, sort, sorts, result };
}

/** The data of a genre page. null: the catalog knows no such genre (the page says 404). */
export async function loadGenre(site: Site, name: string, params: Params): Promise<BrowseData | null> {
  const known = await loadFacets(site).catch(() => null);
  if (known && !known.genres.some((g) => g.id === name)) return null;
  return loadBrowse(site, { genres: [name] }, params);
}

/** The year of the address, or 0 when it is not a year that the archive shows. */
export function yearFrom(text: string) {
  const year = /^\d{4}$/.test(text) ? Number(text) : 0;
  return year >= FIRST_YEAR - 30 && year <= thisYear() + 1 ? year : 0;
}

export const loadYear = (site: Site, year: number, params: Params) => loadBrowse(site, { year, yearTo: year }, params);

export function BrowseView({ site, path, data, heading, crumbs }: {
  site: Site; path: string; data: BrowseData; heading: string; crumbs: { name: string; href?: string }[];
}) {
  const c = ctxOf(site);
  const { t, w } = c;
  const { page, sort, sorts, result } = data;
  const here = (extra: Record<string, string | number | undefined>) => href(path, { sort: sort === "newest" ? undefined : sort, ...extra });
  return (
    <Frame>
      <Crumbs label={w.breadcrumb} items={[{ name: t.home, href: "/" }, ...crumbs, { name: heading }]} />
      <h1 className="cb-h1" dir="auto">{heading}</h1>
      <SortBar label={t.sort} current={sort}
        items={sorts.map((s) => ({ key: s, label: pick(w.sorts, s), href: href(path, { sort: s === "newest" ? undefined : s }) }))} />
      {!result ? (
        <Notice text={t.noCatalog} action={{ label: t.retry, href: here({ page: page > 1 ? page : undefined }) }} />
      ) : result.items.length === 0 ? (
        <Notice text={t.nothing} action={{ label: t.goHome, href: "/" }} />
      ) : (
        <>
          <PostList items={result.items} c={c} ribbons={sort === "newest"} />
          <Pager page={page} hasNext={result.hasNext} hrefFor={(n) => here({ page: n > 1 ? n : undefined })}
            previous={sort === "newest" ? w.newer : t.previousShort} next={sort === "newest" ? w.older : t.nextShort} w={w} />
        </>
      )}
    </Frame>
  );
}

/** The heading and the crumbs of a genre page and a year page. */
export const genreFrame = (site: Site, name: string) => ({
  path: `/genre/${encodeURIComponent(name)}`, heading: name, crumbs: [{ name: ctxOf(site).t.genres, href: "/genres" }],
});
export const yearFrame = (site: Site, year: number) => {
  const { w } = ctxOf(site);
  return { path: `/year/${year}`, heading: fill(w.releasedIn, { year }), crumbs: [{ name: w.years, href: "/years" }] };
};
