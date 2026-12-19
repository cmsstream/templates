import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { list, newIssues, publishers } from "@/catalog";
import { Empty, Down } from "@/components/lib/state";
import { IssueCard } from "@/components/lib/poster";
import { SeriesView } from "@/components/lib/series-view";
import { Toolbar } from "@/components/lib/toolbar";
import { ViewControls } from "@/components/lib/view-controls";
import { formatDate } from "@/lib/format";
import { context } from "@/lib/context";
import { one, type SP } from "@/lib/params";

type Props = { params: Promise<{ publisher: string }>; searchParams: Promise<SP> };

async function find(id: string) {
  if (!/^\d{1,9}$/.test(id)) return null;
  return (await publishers().catch(() => [])).find((p) => p.id === id) ?? null;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const publisher = await find((await params).publisher);
  return publisher ? { title: publisher.name, alternates: { canonical: `/library/${publisher.id}` } } : { robots: { index: false } };
}

/** A library = a publisher. Tabs: its series, and its issues among the latest releases. */
export default async function LibraryPage({ params, searchParams }: Props) {
  const { publisher: id } = await params;
  const sp = await searchParams;
  const publisher = await find(id);
  if (!publisher) notFound();
  const { site, t, w, lang } = await context();
  const path = `/library/${id}`;
  const tab = one(sp, "tab") === "issues" ? "issues" : "series";
  const tabs = (
    <nav className="lb-tabs" aria-label={publisher.name}>
      <Link href={path} aria-current={tab === "series" ? "page" : undefined}>{w.series}</Link>
      <Link href={`${path}?tab=issues`} aria-current={tab === "issues" ? "page" : undefined}>{w.recentIssues}</Link>
    </nav>
  );
  if (tab === "series") {
    return <SeriesView path={path} sp={sp} heading={publisher.name} fixedMaker={id} tabs={tabs} back={{ href: "/series", label: w.allSeries }} />;
  }
  // Comic Vine cannot list the issues of one publisher: keep, from the latest releases, those of its series.
  const [mine, recent] = await Promise.all([
    list(site, { maker: id, perPage: 100, sort: "updated" }).catch(() => null),
    newIssues(1, 100).catch(() => null),
  ]);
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
