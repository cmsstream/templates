import type { Metadata } from "next";
import { context } from "@/lib/context";
import type { SP } from "@/lib/params";
import { IssuesView, loadIssues } from "@/views/issues";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await context()).w.issues, alternates: { canonical: "/issues" } };
}

export default async function IssuesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const { site } = await context();
  return <IssuesView site={site} data={await loadIssues(site, await searchParams)} />;
}
