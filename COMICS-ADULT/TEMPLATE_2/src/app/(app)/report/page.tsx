import type { Metadata } from "next";
import { Toolbar } from "@/components/lib/toolbar";
import { context } from "@/lib/context";
import ReportForm from "./report-form";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await context();
  return { title: t.report, robots: { index: false } };
}

/** /report?title=<id>&catalog=<catalog>: the CMS uses both to hide a title. */
export default async function Page({ searchParams }: { searchParams: Promise<{ title?: string; catalog?: string }> }) {
  const { title = "", catalog = "" } = await searchParams;
  const { t, w, lang } = await context();
  return (
    <>
      <Toolbar t={t} w={w} lang={lang} title={t.report} heading={false} />
      <div className="lb-page"><ReportForm title={title.slice(0, 60) || null} catalog={catalog.slice(0, 30)} /></div>
    </>
  );
}
