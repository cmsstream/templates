import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { IssuesView, loadIssues } from "@/views/issues";

export async function generateMetadata(): Promise<Metadata> {
  const w = myWords((await getSite()).language);
  return { title: w.newIssues, description: w.issuesHelp, alternates: { canonical: "/issues" } };
}

export default async function Issues({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const site = await getSite();
  return <IssuesView site={site} data={await loadIssues(site, await searchParams)} />;
}
