import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { labelsFor } from "@/lib/labels";
import type { RawParams } from "@/lib/params";
import { BrowseView, loadBrowse } from "@/views/browse";

export async function generateMetadata(): Promise<Metadata> {
  return { title: labelsFor(await getSite()).w.browse };
}

export default async function Browse({ searchParams }: { searchParams: Promise<RawParams> }) {
  const site = await getSite();
  return <BrowseView site={site} data={await loadBrowse(site, await searchParams)} />;
}
