import Link from "@/components/link";
import { notFound } from "next/navigation";
import { list, newIssues, publishers } from "@/catalog";
import { IssueCard } from "@/components/lib/poster";
import { Down, Empty } from "@/components/lib/state";
import { Toolbar } from "@/components/lib/toolbar";
import { ViewControls } from "@/components/lib/view-controls";
import type { Site } from "@/kit/cms";
import { formatDate } from "@/lib/format";
import { one, type SP } from "@/lib/params";
import { siteWords } from "@/lib/site-words";
import { loadSeries, SeriesView } from "./series";

/** A publisher of the catalog, or null (not a number, or not one of the publishers of this website). */
export async function findPublisher(id: string) {
  if (!/^\d{1,9}$/.test(id)) return null;
  return (await publishers().catch(() => [])).find((p) => p.id === id) ?? null;
}

/** A library = a publisher. Tabs: its series, and its issues among the latest releases. */
export async function loadLibrary(site: Site, id: string, sp: SP) {
  const publisher = await findPublisher(id);
  if (!publisher) return null;
  if (one(sp, "tab") !== "issues") return { publisher, id, tab: "series" as const, series: await loadSeries(site, sp, id) };
  // Comic Vine cannot list the issues of one publisher: keep, from the latest releases, those of its series.
  const [mine, recent] = await Promise.all([
    list(site, { maker: id, perPage: 100, sort: "updated" }).catch(() => null),
    newIssues(1, 100).catch(() => null),
  ]);
  return { publisher, id, tab: "issues" as const, mine, recent };
}
export type LibraryData = Awaited<ReturnType<typeof loadLibrary>>;

export function LibraryView({ site, data }: { site: Site; data: LibraryData }) {
  if (!data) notFound();
  const { t, w, lang } = siteWords(site);
  const { publisher, id, tab } = data;
  const path = `/library/${id}`;
  const tabs = (
    <nav className="lb-tabs" aria-label={publisher.name}>
      <Link href={path} aria-current={tab === "series" ? "page" : undefined}>{w.series}</Link>
      <Link href={`${path}?tab=issues`} aria-current={tab === "issues" ? "page" : undefined}>{w.recentIssues}</Link>
    </nav>
  );
  if (data.tab === "series") {
    return <SeriesView site={site} data={data.series} path={path} heading={publisher.name} fixedMaker={id} tabs={tabs} back={{ href: "/series", label: w.allSeries }} />;
  }
  const { mine, recent } = data;
  const ids = new Set((mine?.items ?? []).map((s) => s.id));
  const issues = (recent ?? []).filter((i) => ids.has(i.series.id));
  return (
    <>
      <Toolbar t={t} w={w} lang={lang} title={publisher.name} count={mine && recent ? issues.length : null} back={{ href: "/series", label: w.allSeries }}>
        <ViewControls w={w} showPer={false} />
      </Toolbar>
      {tabs}
      <div className="lb-page">
        {(!mine || !recent) && <Down text={t.noCatalog} retry={t.retry} href={`${path}?tab=issues`} />}
        {mine && recent && issues.length === 0 && <Empty text={w.noIssuesHere} action={{ href: path, label: w.series }} />}
        {issues.length > 0 && (
          <ul className="lb-grid">
            {issues.map((unit, i) => (
              <li key={unit.id}>
                <IssueCard unit={unit} series={{ ...unit.series, catalog: "comicvine", catalogId: unit.series.id }} w={w} date={formatDate(unit.date, lang)} eager={i < 6} />
              </li>
            ))}
          </ul>
        )}
      </div>
    </>
  );
}
