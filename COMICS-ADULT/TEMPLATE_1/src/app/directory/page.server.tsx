import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { DirectoryPageView, loadDirectoryPage } from "@/views/directory-page";
import type { DirParams } from "@/views/directory";

export async function generateMetadata(): Promise<Metadata> {
  const w = myWords((await getSite()).language);
  return { title: w.directory, description: w.directoryHelp, alternates: { canonical: "/directory" } };
}

export default async function Directory({ searchParams }: { searchParams: Promise<DirParams> }) {
  const site = await getSite();
  const params = await searchParams;
  return <DirectoryPageView site={site} params={params} data={await loadDirectoryPage(site, params)} />;
}
