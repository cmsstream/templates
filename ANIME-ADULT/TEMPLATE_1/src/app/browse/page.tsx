import type { Metadata } from "next";
import { facets as getFacets, list } from "@/catalog";
import { Results } from "@/components/results";
import { getSite } from "@/kit/cms";
import { labelsFor } from "@/lib/labels";
import { parseFilters, type RawParams } from "@/lib/params";

export async function generateMetadata(): Promise<Metadata> {
  return { title: labelsFor(await getSite()).w.browse };
}

export default async function Browse({ searchParams }: { searchParams: Promise<RawParams> }) {
  const site = await getSite();
  const labels = labelsFor(site);
  const facets = await getFacets(site).catch(() => null);
  const query = parseFilters(await searchParams, facets);
  const page = await list(site, query).catch(() => null);
  return (
    <div className="mx-auto flex max-w-[110rem] flex-col gap-4">
      <h1 className="text-2xl font-bold md:text-3xl">{labels.w.browse}</h1>
      <Results base="/browse" query={query} facets={facets} page={page} labels={labels} />
    </div>
  );
}
