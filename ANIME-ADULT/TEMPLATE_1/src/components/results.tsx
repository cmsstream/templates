import { ChevronLeft, ChevronRight, SearchX, X } from "lucide-react";
import Link from "@/components/link";
import type { Facets, Page, Query, Title } from "@/catalog";
import { PosterCard, type Labels } from "@/components/poster-card";
import { TagDialog } from "@/components/tag-dialog";
import { chosenCount, hrefOf } from "@/lib/params";
import { enumWord, fill } from "@/lib/words";

const field = "min-h-11 w-full rounded-lg border bg-card px-3 text-base focus-visible:outline-2 focus-visible:outline-[var(--brand)]";

/** The filter controls, the chosen chips and the poster wall. Browse and search both use it. */
export function Results({ base, query, facets, page, labels }: {
  base: string; query: Query; facets: Facets | null; page: Page<Title> | null; labels: Labels;
}) {
  const { t, w } = labels;
  const supports = new Set(facets?.supports ?? []);
  const current = query.sort ?? (query.q ? "" : "trending");
  const chips: { key: string; label: string; mode: "in" | "out" | "plain"; href: string }[] = [
    ...(query.tags ?? []).map((v) => ({ key: `t${v}`, label: v, mode: "in" as const, href: hrefOf(base, query, { tags: query.tags!.filter((x) => x !== v), page: undefined }) })),
    ...(query.notTags ?? []).map((v) => ({ key: `n${v}`, label: v, mode: "out" as const, href: hrefOf(base, query, { notTags: query.notTags!.filter((x) => x !== v), page: undefined }) })),
    ...(query.genres ?? []).map((v) => ({ key: `g${v}`, label: v, mode: "in" as const, href: hrefOf(base, query, { genres: query.genres!.filter((x) => x !== v), page: undefined }) })),
    ...(query.notGenres ?? []).map((v) => ({ key: `x${v}`, label: v, mode: "out" as const, href: hrefOf(base, query, { notGenres: query.notGenres!.filter((x) => x !== v), page: undefined }) })),
    ...(query.kind ? [{ key: "kind", label: enumWord(w.kinds, query.kind), mode: "plain" as const, href: hrefOf(base, query, { kind: undefined, page: undefined }) }] : []),
    ...(query.status ? [{ key: "status", label: enumWord(w.statuses, query.status), mode: "plain" as const, href: hrefOf(base, query, { status: undefined, page: undefined }) }] : []),
    ...(query.year || query.yearTo ? [{ key: "year", label: `${query.year ?? ""}–${query.yearTo ?? ""}`, mode: "plain" as const, href: hrefOf(base, query, { year: undefined, yearTo: undefined, page: undefined }) }] : []),
    ...(query.minScore ? [{ key: "score", label: `≥ ${query.minScore / 10}`, mode: "plain" as const, href: hrefOf(base, query, { minScore: undefined, page: undefined }) }] : []),
  ];
  const keep: Record<string, string> = {
    ...(query.q ? { q: query.q } : {}), ...(query.sort ? { sort: query.sort } : {}), ...(query.kind ? { kind: query.kind } : {}),
    ...(query.status ? { status: query.status } : {}), ...(query.year ? { year: String(query.year) } : {}),
    ...(query.yearTo ? { yearTo: String(query.yearTo) } : {}), ...(query.minScore ? { minScore: String(query.minScore) } : {}),
  };
  const hasMore = supports.has("kind") || supports.has("status") || supports.has("year") || supports.has("minScore");
  const page_n = query.page ?? 1;
  const reset = query.q ? hrefOf(base, { q: query.q }) : base;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        {facets && <TagDialog base={base} tags={facets.tags} genres={facets.genres}
          chosen={{ tags: query.tags ?? [], notTags: query.notTags ?? [], genres: query.genres ?? [], notGenres: query.notGenres ?? [] }}
          keep={Object.fromEntries(Object.entries(keep).filter(([k]) => k !== "page"))} />}
        {facets && facets.sorts.length > 0 && (
          <nav aria-label={t.sort} className="min-w-0 max-w-full">
            <ul className="flex gap-1 overflow-x-auto rounded-full border bg-card p-1 [contain:paint]">
              {facets.sorts.map((s) => (
                <li key={s} className="shrink-0">
                  <Link href={hrefOf(base, query, { sort: s, page: undefined })} aria-current={current === s ? "true" : undefined}
                    className="inline-flex min-h-10 items-center rounded-full px-4 text-sm font-semibold text-muted-foreground hover:text-foreground aria-[current=true]:bg-[var(--brand)] aria-[current=true]:text-[var(--brand-ink)]">
                    {enumWord(w.sorts, s)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        )}
      </div>

      {facets && hasMore && (
        <details className="rounded-2xl border bg-card/60">
          <summary className="flex min-h-11 cursor-pointer items-center px-4 font-semibold">{w.otherFilters}</summary>
          <form method="get" action={base} className="grid gap-3 border-t p-4 sm:grid-cols-2 lg:grid-cols-5">
            {Object.entries(keep).filter(([k]) => !["kind", "status", "year", "yearTo", "minScore"].includes(k)).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
            {(query.tags ?? []).map((v) => <input key={`t${v}`} type="hidden" name="tags" value={v} />)}
            {(query.notTags ?? []).map((v) => <input key={`n${v}`} type="hidden" name="notTags" value={v} />)}
            {(query.genres ?? []).map((v) => <input key={`g${v}`} type="hidden" name="genres" value={v} />)}
            {(query.notGenres ?? []).map((v) => <input key={`x${v}`} type="hidden" name="notGenres" value={v} />)}
            {supports.has("kind") && (
              <label className="flex flex-col gap-1 text-sm font-medium">{t.kind}
                <select name="kind" defaultValue={query.kind ?? ""} className={field}>
                  <option value="">{t.typeAll}</option>
                  {facets.kinds.map((k) => <option key={k} value={k}>{enumWord(w.kinds, k)}</option>)}
                </select>
              </label>
            )}
            {supports.has("status") && (
              <label className="flex flex-col gap-1 text-sm font-medium">{t.status}
                <select name="status" defaultValue={query.status ?? ""} className={field}>
                  <option value="">{t.typeAll}</option>
                  {facets.statuses.map((s) => <option key={s} value={s}>{enumWord(w.statuses, s)}</option>)}
                </select>
              </label>
            )}
            {supports.has("year") && (
              <label className="flex flex-col gap-1 text-sm font-medium">{w.yearFrom}
                <input name="year" type="number" inputMode="numeric" min={1950} max={2100} defaultValue={query.year} className={field} />
              </label>
            )}
            {supports.has("yearTo") && (
              <label className="flex flex-col gap-1 text-sm font-medium">{w.yearTo}
                <input name="yearTo" type="number" inputMode="numeric" min={1950} max={2100} defaultValue={query.yearTo} className={field} />
              </label>
            )}
            {supports.has("minScore") && (
              <label className="flex flex-col gap-1 text-sm font-medium">{w.minScore}
                <input name="minScore" type="number" inputMode="numeric" min={1} max={100} step={5} defaultValue={query.minScore} className={field} />
              </label>
            )}
            <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-5">
              <button className="kit-button !rounded-full px-6">{w.apply}</button>
              <Link href={hrefOf(base, { q: query.q, tags: query.tags, notTags: query.notTags, genres: query.genres, notGenres: query.notGenres, sort: query.sort })}
                className="inline-flex min-h-11 items-center rounded-full border px-5 font-semibold hover:bg-secondary">{t.reset}</Link>
            </div>
          </form>
        </details>
      )}

      {chips.length > 0 && (
        <ul className="flex flex-wrap items-center gap-2" aria-label={w.openFilters}>
          {chips.map((chip) => (
            <li key={chip.key}>
              <Link href={chip.href} aria-label={fill(w.removeChip, { name: chip.label })}
                className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm hover:bg-secondary ${chip.mode === "out" ? "border-dashed line-through" : ""}`}
                style={chip.mode === "in" ? { background: "color-mix(in srgb, var(--brand) 22%, transparent)", borderColor: "var(--brand)" } : undefined}>
                {chip.label}<X size={14} aria-hidden="true" />
              </Link>
            </li>
          ))}
          {chosenCount(query) + chips.length > 1 && (
            <li><Link href={reset} className="inline-flex min-h-9 items-center px-2 text-sm font-semibold text-muted-foreground hover:text-foreground">{t.reset}</Link></li>
          )}
        </ul>
      )}

      {page === null ? (
        <div role="alert" className="grid place-items-center gap-3 rounded-2xl border p-10 text-center">
          <p className="text-lg">{t.noCatalog}</p>
          <Link href={hrefOf(base, query)} className="kit-button">{t.retry}</Link>
        </div>
      ) : page.items.length === 0 ? (
        <div className="grid place-items-center gap-3 rounded-2xl border p-10 text-center">
          <SearchX size={36} aria-hidden="true" className="text-muted-foreground" />
          <p className="text-lg font-semibold">{t.nothing}</p>
          <p className="text-muted-foreground">{w.emptyResultsHint}</p>
          {(chips.length > 0 || query.q) && <Link href={base} className="kit-button">{t.reset}</Link>}
        </div>
      ) : (
        <>
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(9.5rem,44%),1fr))] gap-3 md:gap-4 lg:grid-cols-[repeat(auto-fill,minmax(11rem,1fr))]">
            {page.items.map((title, i) => <li key={title.id} className="min-w-0"><PosterCard title={title} labels={labels} eager={i < 6} /></li>)}
          </ul>
          {(page_n > 1 || page.hasNext) && (
            <nav aria-label={t.morePages} className="flex items-center justify-center gap-3 py-2">
              {page_n > 1 ? (
                <Link href={hrefOf(base, query, { page: page_n - 1 === 1 ? undefined : page_n - 1 })} rel="prev" className="inline-flex min-h-11 items-center gap-1 rounded-full border px-4 font-semibold hover:bg-secondary">
                  <ChevronLeft size={18} aria-hidden="true" className="rtl:rotate-180" />{t.previousShort}
                </Link>
              ) : <span />}
              <span className="text-sm text-muted-foreground">{fill(w.pageN, { n: page_n })}</span>
              {page.hasNext ? (
                <Link href={hrefOf(base, query, { page: page_n + 1 })} rel="next" className="inline-flex min-h-11 items-center gap-1 rounded-full border px-4 font-semibold hover:bg-secondary">
                  {t.nextShort}<ChevronRight size={18} aria-hidden="true" className="rtl:rotate-180" />
                </Link>
              ) : <span />}
            </nav>
          )}
        </>
      )}
    </div>
  );
}
