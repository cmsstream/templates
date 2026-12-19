// A list page of the archive (a genre or a year): sort bar, release posts with month ribbons, pager.
import { facets as loadFacets, list } from "@/catalog";
import type { Query } from "@/catalog/types";
import { Frame } from "@/components/frame";
import { PostList } from "@/components/post";
import { Crumbs, Notice, Pager, SortBar } from "@/components/ui";
import type { Ctx } from "@/lib/page";
import { href, pageOf, type Params } from "@/lib/params";
import { pick } from "@/lib/words";

const SORTS = ["newest", "trending", "popular", "score", "az"];

export async function Browse({ c, path, filter, params, heading, crumbs }: {
  c: Ctx; path: string; filter: Query; params: Params; heading: string; crumbs: { name: string; href?: string }[];
}) {
  const { t, w, site } = c;
  const known = await loadFacets(site).catch(() => null);
  const sorts = SORTS.filter((s) => !known || known.sorts.includes(s));
  const asked = Array.isArray(params.sort) ? params.sort[0] : params.sort;
  const sort = asked && sorts.includes(asked) ? asked : "newest";
  const page = pageOf(params);
  const result = await list(site, { ...filter, sort, page, perPage: 12 }).catch(() => null);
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
