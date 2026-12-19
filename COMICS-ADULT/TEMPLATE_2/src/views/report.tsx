import { Toolbar } from "@/components/lib/toolbar";
import type { Site } from "@/kit/cms";
import { siteWords } from "@/lib/site-words";
import ReportForm from "@/app/(app)/report/report-form";

/** /report?title=<id>&catalog=<catalog>: the CMS uses both to hide a title. */
export function ReportView({ site, title, catalog }: { site: Site; title: string; catalog: string }) {
  const { t, w, lang } = siteWords(site);
  return (
    <>
      <Toolbar t={t} w={w} lang={lang} title={t.report} heading={false} />
      <div className="lb-page"><ReportForm title={title.slice(0, 60) || null} catalog={catalog.slice(0, 30)} /></div>
    </>
  );
}
