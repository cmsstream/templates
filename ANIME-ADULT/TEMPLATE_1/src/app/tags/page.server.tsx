import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { labelsFor } from "@/lib/labels";
import { loadTags, TagsView } from "@/views/tags";

export async function generateMetadata(): Promise<Metadata> {
  return { title: labelsFor(await getSite()).w.tags };
}

export default async function TagsPage() {
  const site = await getSite();
  return <TagsView site={site} facets={await loadTags(site)} />;
}
