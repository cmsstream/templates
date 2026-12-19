import type { Metadata } from "next";
import { facets as getFacets, list } from "@/catalog";
import { Results } from "@/components/results";
import { getSite } from "@/kit/cms";
import { labelsFor } from "@/lib/labels";
import { parseFilters, type RawParams } from "@/lib/params";

export async function generateMetadata(): Promise<Metadata> {
  return { title: labelsFor(await getSite()).t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: { searchParams: Promise<RawParams> }) {
  const site = await getSite();
  const labels = labelsFor(site);
  const facets = await getFacets(site).catch(() => null);
  const query = parseFilters(await searchParams, facets);
  const page = await list(site, query).catch(() => null);
  return (
    <div className="mx-auto flex max-w-[110rem] flex-col gap-4">
      <h1 className="text-2xl font-bold md:text-3xl">
        {query.q ? <>{labels.t.results} <span style={{ color: "color-mix(in srgb, var(--brand) 70%, var(--kit-text))" }}>“{query.q}”</span></> : labels.t.search}
      </h1>
      <form action="/search" method="get" role="search" className="flex gap-2">
        {query.tags?.map((v) => <input key={`t${v}`} type="hidden" name="tags" value={v} />)}
        {query.notTags?.map((v) => <input key={`n${v}`} type="hidden" name="notTags" value={v} />)}
        {query.genres?.map((v) => <input key={`g${v}`} type="hidden" name="genres" value={v} />)}
        {query.notGenres?.map((v) => <input key={`x${v}`} type="hidden" name="notGenres" value={v} />)}
        {query.sort && <input type="hidden" name="sort" value={query.sort} />}
        <input name="q" type="search" defaultValue={query.q ?? ""} maxLength={100} aria-label={labels.w.searchTitles} placeholder={labels.w.searchTitles}
          className="min-h-12 min-w-0 flex-1 rounded-full border bg-card px-5 text-base focus-visible:outline-2 focus-visible:outline-[var(--brand)]" />
        <button className="kit-button !rounded-full px-6">{labels.t.find}</button>
      </form>
      <Results base="/search" query={query} facets={facets} page={page} labels={labels} />
    </div>
  );
}
