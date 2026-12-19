import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { loadTags, TagsView } from "@/views/tags";

type Props = { searchParams: Promise<{ sort?: string }> };

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).tags, alternates: { canonical: "/tags" } };
}

export default async function Tags({ searchParams }: Props) {
  const { sort } = await searchParams;
  const site = await getSite();
  return <TagsView site={site} data={await loadTags(site)} sort={sort} />;
}
