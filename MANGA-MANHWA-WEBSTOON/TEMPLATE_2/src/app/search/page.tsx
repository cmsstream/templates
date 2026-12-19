// Advanced search. All the state is in the address; the form is a plain GET form, so it works without JavaScript.
import type { Metadata } from "next";
import Link from "next/link";
import { ChevronDown, RotateCcw, Search as SearchIcon, SlidersHorizontal } from "lucide-react";
import { facets, list, type Facets } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { Results } from "@/components/results";
import { TagPicker } from "@/components/tag-picker";
import { formats } from "@/components/ui";
import { hasFilters, readState, toQuery, type Params } from "@/lib/search-query";
import { enumWord, myWords } from "@/lib/words";

export async function generateMetadata({ searchParams }: { searchParams: Promise<Params> }): Promise<Metadata> {
  const site = await getSite();
  const q = (await searchParams).q;
  return { title: typeof q === "string" && q ? `${wordsFor(site.language).results} ${q.slice(0, 60)}` : myWords(site.language).advancedSearch, robots: { index: !q } };
}

export default async function SearchPage({ searchParams }: { searchParams: Promise<Params> }) {
  const site = await getSite();
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const f = formats(site.language);
  const params = await searchParams;
  const filters: Facets | null = await facets(site).catch(() => null);
  const state = readState(params, filters);
  const page = await list(site, toQuery(state)).catch(() => null);
  const can = (key: string) => !!filters?.supports.includes(key as never);

  // Tag groups: the genres first, then the groups of the catalog.
  const groups = new Map<string, { id: string; name: string }[]>();
  for (const tag of filters?.tags ?? []) groups.set(tag.group || "", [...(groups.get(tag.group || "") ?? []), tag]);
  const chosen = new Set([...state.tags, ...state.notTags]);
  const chosenGenres = state.genres.length + state.notGenres.length;
  const select = (name: string, label: string, value: string, options: { value: string; label: string }[], empty = w.any) => (
    <label className="flex min-w-0 flex-col gap-1 text-[11px] font-semibold text-muted-foreground">{label}
      <select name={name} defaultValue={value} className="dex-field !text-foreground">
        <option value="">{empty}</option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </label>
  );

  return (
    <div className="flex flex-col gap-3">
      <h1 className="text-lg font-extrabold tracking-tight">{w.advancedSearch}</h1>
      <form action="/search" method="get" className="dex-card flex flex-col gap-3 p-3">
        <input type="hidden" name="view" value={state.view === "list" ? "" : state.view} disabled={state.view === "list"} />
        <div className="flex flex-wrap gap-2">
          <label className="relative min-w-0 flex-1 basis-56">
            <span className="sr-only">{t.search}</span>
            <SearchIcon size={15} aria-hidden="true" className="pointer-events-none absolute start-2.5 top-1/2 -translate-y-1/2 text-muted-foreground" />
            <input name="q" type="search" defaultValue={state.q} placeholder={t.searchPlaceholder} className="dex-field ps-8" autoComplete="off" />
          </label>
          <button className="dex-btn !min-h-9 px-4" data-primary><SearchIcon size={14} aria-hidden="true" />{w.doSearch}</button>
        </div>
        {filters && (
          <details open={hasFilters(state) || undefined} className="group">
            <summary className="dex-btn w-fit list-none [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span className="group-open:hidden">{w.showFilters}</span><span className="hidden group-open:inline">{w.hideFilters}</span>
              <ChevronDown size={14} aria-hidden="true" className="transition-transform group-open:rotate-180" />
            </summary>
            <div className="mt-3 grid grid-cols-2 gap-2.5 md:grid-cols-3 xl:grid-cols-6">
              {can("kind") && !!filters.kinds.length && select("kind", w.pubType, state.kind, filters.kinds.map((k) => ({ value: k, label: enumWord(w, k) })))}
              {can("status") && !!filters.statuses.length && select("status", w.pubStatus, state.status, filters.statuses.map((k) => ({ value: k, label: enumWord(w, k) })))}
              {can("country") && !!filters.countries.length && select("country", w.origLang, state.country, filters.countries.map((c) => ({ value: c, label: `${c} · ${f.country(c)}` })))}
              {can("year") && (
                <label className="flex min-w-0 flex-col gap-1 text-[11px] font-semibold text-muted-foreground">{w.yearFrom}
                  <input name="year" type="number" inputMode="numeric" min={1900} max={2100} defaultValue={state.year} className="dex-field !text-foreground" />
                </label>
              )}
              {can("yearTo") && (
                <label className="flex min-w-0 flex-col gap-1 text-[11px] font-semibold text-muted-foreground">{w.yearTo}
                  <input name="yearTo" type="number" inputMode="numeric" min={1900} max={2100} defaultValue={state.yearTo} className="dex-field !text-foreground" />
                </label>
              )}
              {can("minScore") && select("minScore", w.minScore, state.minScore, [10, 20, 30, 40, 50, 60, 70, 80, 90].map((n) => ({ value: String(n), label: f.decimal(n / 10) })))}
              {can("sort") && select("sort", w.sortBy, state.sort, filters.sorts.map((s) => ({ value: s, label: enumWord(w, s) })), t.sortDefault)}
            </div>

            {(can("genres") || can("tags")) && (
              <div className="mt-3 flex flex-col gap-1.5">
                <p className="text-[11px] text-muted-foreground">{w.tagHelp}</p>
                {can("genres") && !!filters.genres.length && (
                  <details open className="dex-card !bg-transparent">
                    <summary className="flex min-h-9 cursor-pointer items-center gap-2 px-3 text-xs font-bold">{t.genres}
                      {!!chosenGenres && <span className="dex-pill" data-strong>{chosenGenres}</span>}</summary>
                    <div className="p-2.5 pt-0"><TagPicker items={filters.genres} include={state.genres} exclude={state.notGenres} includeName="genres" excludeName="notGenres" labels={{ in: w.included, out: w.excluded }} /></div>
                  </details>
                )}
                {can("tags") && [...groups.entries()].map(([group, items]) => {
                  const picked = items.filter((i) => chosen.has(i.id)).length;
                  return (
                    <details key={group} open={!!picked || undefined} className="dex-card !bg-transparent">
                      <summary className="flex min-h-9 cursor-pointer items-center gap-2 px-3 text-xs font-bold">{group || w.tagsTitle}
                        {!!picked && <span className="dex-pill" data-strong>{picked}</span>}</summary>
                      <div className="p-2.5 pt-0"><TagPicker items={items} include={state.tags} exclude={state.notTags} includeName="tags" excludeName="notTags" labels={{ in: w.included, out: w.excluded }} /></div>
                    </details>
                  );
                })}
              </div>
            )}
            <div className="mt-3 flex flex-wrap justify-end gap-2">
              <Link href={state.view === "list" ? "/search" : `/search?view=${state.view}`} className="dex-btn"><RotateCcw size={14} aria-hidden="true" />{w.resetFilters}</Link>
              <button className="dex-btn" data-primary><SearchIcon size={14} aria-hidden="true" />{w.doSearch}</button>
            </div>
          </details>
        )}
      </form>
      <Results base="/search" state={state} page={page} language={site.language} t={t} w={w} clearHref="/search" />
    </div>
  );
}
