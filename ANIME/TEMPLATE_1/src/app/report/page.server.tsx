import type { Metadata } from "next";
import Container from "@/components/container";
import ReportForm from "./report-form";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).report, robots: { index: false } };
}

export default async function Page({ searchParams }: { searchParams: Promise<{ title?: string }> }) {
  const value = Number((await searchParams).title);
  return (
    <Container className="pt-28 pb-16 min-h-[70vh]">
      <ReportForm title={Number.isInteger(value) && value > 0 ? value : null} />
    </Container>
  );
}
