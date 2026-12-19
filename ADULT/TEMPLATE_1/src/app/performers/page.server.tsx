import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import type { SP } from "@/lib/params";
import { textFor } from "@/lib/words";
import { DirectoryView, loadDirectoryPage } from "@/views/directory";

export async function generateMetadata(): Promise<Metadata> {
  return { title: textFor((await getSite()).language).performers, alternates: { canonical: "/performers" } };
}

export default async function Page({ searchParams }: { searchParams: Promise<SP> }) {
  const site = await getSite();
  const sp = await searchParams;
  return <DirectoryView kind="performers" site={site} sp={sp} found={await loadDirectoryPage("performers", sp)} />;
}
