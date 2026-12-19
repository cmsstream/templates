import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadTags, TagsView } from "@/views/tags";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).tags, alternates: { canonical: "/tags" } };
}

export default async function TagsPage() {
  const site = await getSite();
  return <TagsView site={site} data={await loadTags(site)} />;
}
