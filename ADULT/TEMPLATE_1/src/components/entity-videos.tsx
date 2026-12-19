// The videos of one channel or one performer: sort tabs, grid, pages.
import Link from "@/components/link";
import { Pager } from "./pager";
import { Empty, Unavailable } from "./states";
import { VideoGrid } from "./video-card";
import { facets, list } from "@/catalog";
import type { Site } from "@/kit/cms";
import { count } from "@/lib/format";
import { PER_PAGE, SORTS, href, parseBrowse, type SP } from "@/lib/params";
import { fill, textFor } from "@/lib/words";

type Filter = { maker?: string; person?: string };

export async function loadEntityVideos(site: Site, filter: Filter, sp: SP) {
  const b = parseBrowse(sp);
  const [page, fac] = await Promise.all([list(site, { ...filter, sort: b.sort || "newest", page: b.page }).catch(() => null), facets(site).catch(() => null)]);
  return { page, fac };
}
export type EntityVideosData = Awaited<ReturnType<typeof loadEntityVideos>>;

export function EntityVideos({ site, base, sp, data }: { site: Site; base: string; sp: SP; data: EntityVideosData }) {
  const t = textFor(site.language);
  const lang = site.language;
  const b = parseBrowse(sp);
  const { page, fac } = data;
  const label: Record<string, string> = {
    newest: t.sortNewest, popular: t.sortPopular, updated: t.sortUpdated, longest: t.sortLongest, shortest: t.sortShortest, oldest: t.sortOldest,
  };
  const sorts = (fac?.sorts ?? SORTS).filter((s) => label[s]);
  const current = b.sort || "newest";
  return (
    <section>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        <ul aria-label={t.sort} className="a1-scroll flex max-w-full gap-1.5 overflow-x-auto">
          {sorts.map((s) => (
            <li key={s} className="shrink-0">
              <Link
                href={href(base, { sort: s === "newest" ? "" : s })} aria-current={current === s ? "true" : undefined}
                className={`inline-flex min-h-9 items-center rounded-full border px-3.5 text-xs font-bold ${current === s ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-secondary hover:border-[var(--brand)]"}`}
              >{label[s]}</Link>
            </li>
          ))}
        </ul>
        {page?.total != null && <p className="text-sm font-semibold text-muted-foreground">{fill(t.resultsCount, { n: count(page.total, lang) })}</p>}
      </div>
      {!page ? (
        <Unavailable t={t} retry={href(base, { sort: b.sort, page: b.page > 1 ? b.page : "" })} />
      ) : page.items.length === 0 ? (
        <Empty t={t} />
      ) : (
        <>
          <VideoGrid items={page.items} t={t} lang={lang} eagerFirst={5} wide />
          <Pager page={page.page} total={page.total} hasNext={page.hasNext} perPage={PER_PAGE} link={(n) => href(base, { sort: b.sort, page: n > 1 ? n : "" })} t={t} lang={lang} />
        </>
      )}
    </section>
  );
}
