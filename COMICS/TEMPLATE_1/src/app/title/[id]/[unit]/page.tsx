import { BookOpen, Flag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, issue, pathOf } from "@/catalog";
import { PageBand } from "@/components/cards";
import { Cover } from "@/components/cover";
import { ReaderStage } from "@/components/reader-stage";
import { Track } from "@/components/track";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { dateText, href, issueSort, searchOf } from "@/lib/format";
import { fill, myWords, roleWord } from "@/lib/words";

type Props = { params: Promise<{ id: string; unit: string }>; searchParams: Promise<{ read?: string }> };

const load = async (id: string, unit: string) => {
  const site = await getSite();
  const [series, found] = await Promise.all([details(site, id), issue(unit)]);
  return { site, series, found };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const { series, found } = await load(id, unit).catch(() => ({ series: null, found: null }));
  if (!series || !found) return { robots: { index: false } };
  return { title: `${series.name} #${found.number}`, description: found.text.slice(0, 160) || undefined, alternates: { canonical: `/title/${id}/${unit}` } };
}

const ORDER = ["writer", "penciler", "penciller", "inker", "colorist", "letterer", "cover", "editor", "artist"];

export default async function IssuePage({ params, searchParams }: Props) {
  const { id, unit } = await params;
  const read = (await searchParams).read === "1";
  let data;
  try {
    data = await load(id, unit);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    const site = await getSite();
    return <><PageBand title={wordsFor(site.language).noCatalog} /><div className="cx-wrap cx-section"><Link href={`/title/${id}/${unit}`} className="cx-btn">{wordsFor(site.language).retry}</Link></div></>;
  }
  const { site, series, found } = data;
  if (!series || !found) notFound();
  const t = wordsFor(site.language), w = myWords(site.language), language = site.language;

  const sorted = [...series.units].sort((a, b) => issueSort(a.number) - issueSort(b.number) || a.date.localeCompare(b.date));
  const at = sorted.findIndex((u) => u.id === unit);
  const prev = at > 0 ? sorted[at - 1] : undefined, next = at >= 0 ? sorted[at + 1] : undefined;
  const label = `${series.name} #${found.number}`;
  const here = `/title/${id}/${unit}`;

  if (read) {
    return (
      <>
        <Track id={series.id} title={label} poster={found.image || series.cover} path={here} unit={unit} />
        <ReaderStage pages={[]} title={label} closeHref={here}
          prevHref={prev ? href(`/title/${id}/${prev.id}`, { read: 1 }) : undefined} nextHref={next ? href(`/title/${id}/${next.id}`, { read: 1 }) : undefined} />
      </>
    );
  }

  // Credits by role: "writer, penciler" gives the person under both roles.
  const byRole = new Map<string, string[]>();
  for (const person of found.people.filter((x) => x.role !== "character")) {
    for (const role of person.role.split(",").map((r) => r.trim().toLowerCase()).filter(Boolean)) {
      byRole.set(role, [...(byRole.get(role) ?? []), person.name]);
    }
  }
  const roles = [...byRole].sort(([a], [b]) => (ORDER.indexOf(a) + 1 || 99) - (ORDER.indexOf(b) + 1 || 99));
  const heroes = found.people.filter((x) => x.role === "character");
  const factWord: Record<string, string> = { pages: w.factPages, price: w.factPrice, rating: t.rating };

  return (
    <>
      <Track id={series.id} title={label} poster={found.image || series.cover} path={here} unit={unit} />
      <section className="cx-dark cx-cut-b" aria-labelledby="issue-title">
        <div className="cx-wrap cx-series-head">
          <Link href={pathOf(series)} className="cx-kicker"><span>{w.backToSeries}: {series.name}</span></Link>
          <h1 id="issue-title" className="cx-display mt-3 mb-2" style={{ fontSize: "clamp(2.2rem, 6.5vw, 4.4rem)", overflowWrap: "anywhere" }} dir="auto">{label}</h1>
          {found.name && <p className="m-0 text-lg cx-muted" dir="auto">{found.name}</p>}
        </div>
      </section>

      <div className="cx-wrap cx-section cx-issue-page">
        <div>
          <div className="cx-big-cover"><Cover src={found.image} alt={label} eager width={440} height={660} /></div>
          <div className="mt-5 flex max-w-[22rem] flex-wrap gap-3">
            <Link href={href(here, { read: 1 })} className="cx-btn"><BookOpen size={18} aria-hidden="true" />{w.readNow}</Link>
            <Link href={`/report?title=${series.catalogId}&catalog=${series.catalog}`} className="cx-btn cx-btn-ghost"><Flag size={16} aria-hidden="true" />{t.report}</Link>
          </div>
        </div>
        <div className="min-w-0">
          {found.text && <p className="cx-prose mt-0 mb-8" dir="auto">{found.text}</p>}
          <h2 className="cx-head mb-3">{w.credits}</h2>
          {roles.length > 0 ? (
            <dl className="cx-deflist mb-8">
              {roles.map(([role, names]) => <div key={role} className="contents"><dt>{roleWord(w, role)}</dt><dd>{names.join(", ")}</dd></div>)}
            </dl>
          ) : <p className="cx-muted mb-8" dir="auto">{series.maker?.name}</p>}

          {(found.arcs.length > 0 || found.date || found.facts.length > 0 || series.maker) && (
            <>
              <h2 className="cx-head mb-3">{w.facts}</h2>
              <dl className="cx-deflist mb-8">
                {series.maker && <div className="contents"><dt>{w.publisher}</dt><dd><Link className="inline-flex min-h-6 items-center underline" href={`/publishers/${series.maker.id}`} dir="auto">{series.maker.name}</Link></dd></div>}
                {found.date && <div className="contents"><dt>{w.onSale}</dt><dd>{dateText(found.date, language, true)}</dd></div>}
                {found.arcs.length > 0 && <div className="contents"><dt>{w.storyArc}</dt><dd>{found.arcs.map((a) => a.name).join(", ")}</dd></div>}
                {found.facts.map((f) => <div key={f.key} className="contents"><dt>{factWord[f.key] ?? f.key}</dt><dd>{f.value}</dd></div>)}
              </dl>
            </>
          )}

          {heroes.length > 0 && (
            <>
              <h2 className="cx-head mb-3">{t.characters}</h2>
              <ul className="cx-chips mb-8">
                {heroes.map((c) => <li key={c.id}><Link href={searchOf(c.name)} dir="auto">{c.name}</Link></li>)}
              </ul>
            </>
          )}

          <nav className="flex flex-wrap justify-between gap-3" aria-label={w.issues}>
            {prev ? <Link href={`/title/${id}/${prev.id}`} className="cx-btn cx-btn-ghost">{w.prevIssue}: #{prev.number}</Link> : <span />}
            {next ? <Link href={`/title/${id}/${next.id}`} className="cx-btn">{w.nextIssue}: #{next.number}</Link> : <span />}
          </nav>
        </div>
      </div>
    </>
  );
}
