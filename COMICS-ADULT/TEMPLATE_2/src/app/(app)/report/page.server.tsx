import type { Metadata } from "next";
import { context } from "@/lib/context";
import { ReportView } from "@/views/report";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await context();
  return { title: t.report, robots: { index: false } };
}

/** /report?title=<id>&catalog=<catalog>: the CMS uses both to hide a title. */
export default async function Page({ searchParams }: { searchParams: Promise<{ title?: string; catalog?: string }> }) {
  const { title = "", catalog = "" } = await searchParams;
  const { site } = await context();
  return <ReportView site={site} title={title} catalog={catalog} />;
}
