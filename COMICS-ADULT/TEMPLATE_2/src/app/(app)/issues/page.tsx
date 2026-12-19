import type { Metadata } from "next";
import { newIssues } from "@/catalog";
import { Pager } from "@/components/lib/pager";
import { IssueCard } from "@/components/lib/poster";
import { Down, Empty } from "@/components/lib/state";
import { Toolbar } from "@/components/lib/toolbar";
import { ViewControls } from "@/components/lib/view-controls";
import { formatDate } from "@/lib/format";
import { context } from "@/lib/context";
import { one, type SP } from "@/lib/params";

const PER = 36;

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await context()).w.issues, alternates: { canonical: "/issues" } };
}

/** The latest released issues of all the series, newest first. The catalog gives no total: only previous and next. */
export default async function IssuesPage({ searchParams }: { searchParams: Promise<SP> }) {
  const { t, w, lang } = await context();
  const page = Math.min(50, Math.max(1, Math.floor(Number(one(await searchParams, "page"))) || 1));
  const items = await newIssues(page, PER).catch(() => null);
  return (
    <>
      <Toolbar t={t} w={w} lang={lang} title={w.issues}>
        <ViewControls w={w} showPer={false} />
      </Toolbar>
      <div className="lb-page">
        {!items && <Down text={t.noCatalog} retry={t.retry} href="/issues" />}
        {items && items.length === 0 && <Empty text={w.noIssuesHere} action={{ href: "/series", label: w.allSeries }} />}
        {items && items.length > 0 && (
          <>
            <Pager path="/issues" params={{}} page={page} total={null} per={PER} hasNext={items.length >= PER} t={t} w={w} lang={lang} />
            <ul className="lb-grid">
              {items.map((unit, i) => (
                <li key={unit.id}>
                  <IssueCard unit={unit} series={{ ...unit.series, catalog: "comicvine", catalogId: unit.series.id }} w={w} date={formatDate(unit.date, lang)} eager={i < 6} />
                </li>
              ))}
            </ul>
            <Pager path="/issues" params={{}} page={page} total={null} per={PER} hasNext={items.length >= PER} t={t} w={w} lang={lang} />
          </>
        )}
      </div>
    </>
  );
}
