import type { Metadata } from "next";
import ReportForm from "./report-form";
import { Container } from "@/components/parts";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).report, robots: { index: false } };
}

/** /report?title=<id>&catalog=<catalog>: the CMS uses both to hide a title. */
export default async function Page({ searchParams }: { searchParams: Promise<{ title?: string; catalog?: string }> }) {
  const { title = "", catalog = "" } = await searchParams;
  return <Container className="py-8"><ReportForm title={title.slice(0, 60) || null} catalog={catalog.slice(0, 30)} /></Container>;
}
