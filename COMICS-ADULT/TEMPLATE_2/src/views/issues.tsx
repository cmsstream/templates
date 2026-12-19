import { newIssues } from "@/catalog";
import { Pager } from "@/components/lib/pager";
import { IssueCard } from "@/components/lib/poster";
import { Down, Empty } from "@/components/lib/state";
import { Toolbar } from "@/components/lib/toolbar";
import { ViewControls } from "@/components/lib/view-controls";
import type { Site } from "@/kit/cms";
import { formatDate } from "@/lib/format";
import { one, type SP } from "@/lib/params";
import { siteWords } from "@/lib/site-words";

const PER = 36;

/** The latest released issues of all the series, newest first. The catalog gives no total: only previous and next. */
export async function loadIssues(_site: Site, sp: SP) {
  const page = Math.min(50, Math.max(1, Math.floor(Number(one(sp, "page"))) || 1));
  const items = await newIssues(page, PER).catch(() => null);
  return { page, items };
}
export type IssuesData = Awaited<ReturnType<typeof loadIssues>>;

export function IssuesView({ site, data }: { site: Site; data: IssuesData }) {
  const { t, w, lang } = siteWords(site);
  const { page, items } = data;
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
