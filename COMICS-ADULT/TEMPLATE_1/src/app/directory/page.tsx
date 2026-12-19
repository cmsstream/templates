import type { Metadata } from "next";
import { DirectoryView, type DirParams } from "@/components/cf/directory-view";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  const w = myWords((await getSite()).language);
  return { title: w.directory, description: w.directoryHelp, alternates: { canonical: "/directory" } };
}

export default async function Directory({ searchParams }: { searchParams: Promise<DirParams> }) {
  const site = await getSite();
  const w = myWords(site.language);
  return (
    <div className="cf-stack">
      <header className="cf-pagehead"><h1>{w.directory}</h1><p className="cf-bubble">{w.directoryHelp}</p></header>
      <DirectoryView site={site} base="/directory" params={await searchParams} />
    </div>
  );
}
