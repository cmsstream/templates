import Link from "@/components/link";
import { LayoutGrid, List as ListIcon, X } from "lucide-react";
import { facets, list, publishers } from "@/catalog";
import { TitleCard } from "@/components/title-card";
import { toCard } from "@/components/card-data";
import { Down } from "@/components/down";
import { FilterPanel } from "@/components/filter-panel";
import { Pager } from "@/components/pager";
import { TitleRow } from "@/components/title-row";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { address, numberText } from "@/lib/format";
import { fill, myWords } from "@/lib/words";

export type BrowseParams = { q?: string; maker?: string; sort?: string; page?: string; view?: string };
const PER = 30;
const sortWord = { updated: "sortUpdated", newest: "sortNewest", az: "sortAz", za: "sortZa", oldest: "sortOldest" } as const;

/** The data of the results: the filters of the address, and the series and the publishers of the catalog. */
export async function loadBrowse(site: Site, params: BrowseParams, publisherId?: string) {
  const filters = await facets(site);
  const q = (params.q ?? "").trim().slice(0, 80);
  const maker = publisherId ?? (/^\d{1,9}$/.test(params.maker ?? "") ? params.maker! : "");
  const sorts = filters.sorts.filter((s): s is keyof typeof sortWord => s in sortWord);
  const sort = sorts.includes(params.sort as keyof typeof sortWord) ? params.sort! : "";
  const page = Math.max(1, Math.min(500, Number(params.page) || 1));
  const view = params.view === "list" ? "list" : "";

  const [result, houses] = await Promise.all([
    list(site, { q, maker: maker || undefined, sort: sort || undefined, page, perPage: PER }).catch(() => null),
    publishers(1).catch(() => []),
  ]);
  return { filters, q, maker, sorts, sort, page, view, result, houses };
}
export type BrowseData = Awaited<ReturnType<typeof loadBrowse>>;

/** Results with filters: the same layout for /browse and /search. All state is in the address. */
export function BrowseView({ site, path, data, publisherId }: { site: Site; path: string; data: BrowseData; publisherId?: string }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  const { filters, q, maker, sorts, sort, page, view, result, houses } = data;
  const keep = { q: q || undefined, maker: publisherId ? undefined : maker || undefined, sort: sort || undefined, view: view || undefined };
  const here = (extra: Record<string, string | undefined>) => address(path, { ...keep, ...extra });
  const found = result !== null;
  const logos = Object.fromEntries(houses.map((p) => [p.id, p.image]));
  const items = result?.items ?? [];
  const makerName = maker ? houses.find((p) => p.id === maker)?.name ?? items.find((i) => i.maker?.id === maker)?.maker?.name ?? "" : "";
  const total = result?.total ?? null;
  const showFilter = filters.supports.includes("maker") && !publisherId;

  const chips: { label: string; href: string }[] = [];
  if (q) chips.push({ label: `“${q}”`, href: here({ q: undefined }) });
  if (maker && !publisherId) chips.push({ label: `${w.filterPublisher}: ${makerName || `#${maker}`}`, href: here({ maker: undefined }) });
  if (sort) chips.push({ label: w[sortWord[sort as keyof typeof sortWord]], href: here({ sort: undefined }) });

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[17rem_1fr]">
      {showFilter ? <FilterPanel action={path} q={q} maker={maker} sort={sort} view={view} publishers={houses.map((p) => ({ id: p.id, name: p.name, image: p.image }))} /> : <div className="hidden lg:block" />}
      <section className="min-w-0" aria-label={t.results}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p id="results" className="text-sm text-muted-foreground" role="status">
            {total !== null && found ? fill(w.seriesN, { n: numberText(site.language, total) }) : ""}
            {page > 1 && found ? ` · ${fill(w.pageN, { n: page })}` : ""}
          </p>
          <div className="flex items-center gap-1" role="group" aria-label={t.display}>
            <Link href={here({ view: undefined, page: undefined })} className="gc-icon-btn" aria-label={w.viewGrid} title={w.viewGrid} aria-current={view ? undefined : "true"}
              style={view ? undefined : { background: "var(--brand)", color: "var(--brand-ink)" }}><LayoutGrid size={18} aria-hidden="true" /></Link>
            <Link href={here({ view: "list", page: undefined })} className="gc-icon-btn" aria-label={w.viewList} title={w.viewList} aria-current={view ? "true" : undefined}
              style={view ? { background: "var(--brand)", color: "var(--brand-ink)" } : undefined}><ListIcon size={18} aria-hidden="true" /></Link>
          </div>
        </div>
        {sorts.length > 0 && (
          <div className="gc-scroll-x mt-3 gap-2 pb-1" role="group" aria-label={t.sort}>
            {sorts.map((s) => (
              <Link key={s} href={here({ sort: s, page: undefined })} className="gc-chip" aria-pressed={(sort || sorts[0]) === s}>{w[sortWord[s]]}</Link>
            ))}
          </div>
        )}
        {chips.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2" role="group" aria-label={w.activeFilters}>
            {chips.map((c) => (
              <Link key={c.href} href={c.href} className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-border bg-card px-3 text-sm font-semibold hover:bg-secondary" aria-label={`${w.removeFilter}: ${c.label}`}>
                <span className="max-w-[14rem] truncate" dir="auto">{c.label}</span><X size={14} aria-hidden="true" />
              </Link>
            ))}
            <Link href={path} className="text-sm font-semibold underline">{w.clearAll}</Link>
          </div>
        )}

        {!found ? (
          <Down message={t.noCatalog} retry={t.retry} href={here({ page: page > 1 ? String(page) : undefined })} />
        ) : items.length === 0 ? (
          <div className="gc-panel mt-6 p-8 text-center">
            <p className="text-lg font-semibold">{w.noSeries}</p>
            <p className="mt-1 text-muted-foreground">{t.nothing}</p>
            <Link href={path} className="kit-button !rounded-full mt-4">{t.reset}</Link>
          </div>
        ) : view ? (
          <ul className="mt-4 flex flex-col">{items.map((i) => <TitleRow key={i.id} title={i} w={w} language={site.language} logos={logos} />)}</ul>
        ) : (
          <div className="gc-grid mt-5">{items.map((i, n) => <TitleCard key={i.id} title={toCard(i)} logos={logos} priority={n < 6} />)}</div>
        )}
        {found && <Pager path={path} params={keep} page={page} hasNext={result?.hasNext ?? false}
          pages={total ? Math.ceil(total / PER) : null} t={t} />}
      </section>
    </div>
  );
}

/** The whole page of /browse and /search: the same result layout, with its own heading. */
export function ResultsPage({ site, path, params, data }: { site: Site; path: "/browse" | "/search"; params: BrowseParams; data: BrowseData }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  return (
    <>
      <h1 className="mb-5 text-2xl font-extrabold md:text-4xl">{params.q ? `${t.results} “${params.q.slice(0, 80)}”` : path === "/search" ? t.search : w.series}</h1>
      <BrowseView site={site} path={path} data={data} />
    </>
  );
}
