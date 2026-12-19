import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { DirectoryView, loadDirectory } from "@/views/directory";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).channels, alternates: { canonical: "/channels" } };
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const site = await getSite();
  return <DirectoryView site={site} data={await loadDirectory(site, "channel", await searchParams)} />;
}
