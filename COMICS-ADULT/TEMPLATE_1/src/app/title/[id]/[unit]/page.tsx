import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, issue, pathOf, type Details, type Issue } from "@/catalog";
import { Pic } from "@/components/cf/pic";
import { ReaderNav, type Option } from "@/components/cf/reader-nav";
import { Stage } from "@/components/cf/stage";
import { Track } from "@/components/cf/track";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { fmtDate, issueNumber } from "@/lib/cf";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const [series, one] = await Promise.all([details(await getSite(), id).catch(() => null), issue(unit).catch(() => null)]);
  if (!series || !one) return { robots: { index: false } };
  return { title: `${series.name} ${issueNumber(one.number)}`.trim(), robots: { index: false } };
}

const FACT_WORDS = new Set(["pages", "rating"]);

export default async function Reader({ params }: Props) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language), lang = site.language;
  const { id, unit } = await params;
  let series: Details | null, one: Issue | null;
  try {
    [series, one] = await Promise.all([details(site, id), issue(unit)]);
  } catch (e) {
    if (!(e instanceof CatalogDown)) throw e;
    return (
      <div className="cf-panel cf-bubble cf-empty" role="status"><h1>{w.issueWord}</h1><p>{t.noCatalog}</p>
        <Link className="cf-btn" href={`/title/${id}/${unit}`}>{t.retry}</Link></div>
    );
  }
  if (!series || !one) notFound();

  const base = pathOf(series);
  const units = series.units;
  const at = units.findIndex((u) => u.id === unit);
  const to = (i: number) => (units[i] ? `${base}/${units[i].id}` : null);
  const hrefs = {
    first: at > 0 ? to(0) : null, prev: at > 0 ? to(at - 1) : null,
    next: at >= 0 && at < units.length - 1 ? to(at + 1) : null, newest: at >= 0 && at < units.length - 1 ? to(units.length - 1) : null,
  };
  const label = (u: { number: string; name: string }) => `${issueNumber(u.number) || w.issueWord}${u.name ? ` · ${u.name}` : ""}`;
  const options: Option[] = units.map((u) => ({ id: u.id, label: label(u) }));
  if (at < 0) options.unshift({ id: unit, label: label(one) });
  const credits = one.people.filter((p) => p.role !== "character");
  const date = fmtDate(lang, one.date);
  const facts = one.facts.filter((f) => FACT_WORDS.has(f.key));
  const factName = (k: string) => (k === "pages" ? w.pagesWord : t.rating);
  const heading = label(one);

  return (
    <div className="cf-stack cf-reader">
      <Track id={series.id} title={`${series.name} ${issueNumber(one.number)}`.trim()} poster={one.image || series.cover} path={`${base}/${unit}`} unit={unit} />
      <header className="cf-readhead">
        <p className="cf-label"><Link href={base} title={series.name} dir="auto">{series.name}</Link></p>
        <h1 dir="auto">{heading}</h1>
        {date && <time dateTime={one.date} className="cf-muted">{date}</time>}
      </header>

      <ReaderNav hrefs={hrefs} options={options} current={unit} base={base} keys />
      <div className="cf-panel cf-stage-frame"><Stage pages={[]} alt={heading} w={w} /></div>
      <ReaderNav hrefs={hrefs} options={options} current={unit} base={base} />
      <p className="cf-muted cf-tip">{w.arrowTip}</p>

      <section className="cf-panel cf-notes" aria-labelledby="cf-notes">
        <h2 id="cf-notes" className="cf-label cf-label-big">{w.notes}</h2>
        <div className="cf-notes-grid">
          {one.image && <div className="cf-notes-cover"><Pic src={one.image} alt={`${w.coverWord}: ${heading}`} ratio="3 / 4" width={160} height={213} /></div>}
          <div className="min-w-0">
            {one.text ? <p className="cf-bubble" dir="auto">{one.text}</p> : <p className="cf-muted">{w.noIssues}</p>}
            {facts.length > 0 && (
              <dl className="cf-facts-inline">
                {facts.map((f) => <div key={f.key}><dt>{factName(f.key)}</dt><dd>{f.value}</dd></div>)}
              </dl>
            )}
            {one.arcs.length > 0 && <p><strong>{w.storyArcs}:</strong> {one.arcs.map((a) => a.name).join(" · ")}</p>}
            {credits.length > 0 && (
              <>
                <h3 className="cf-label">{w.credits}</h3>
                <ul className="cf-credits">
                  {credits.map((p) => <li key={`${p.id}-${p.role}`}><strong dir="auto">{p.name}</strong><span className="cf-muted">{p.role}</span></li>)}
                </ul>
              </>
            )}
            <p><Link className="cf-btn cf-btn-quiet" href={`/report?title=${series.catalogId}&catalog=${series.catalog}`}>{t.report}</Link></p>
          </div>
        </div>
      </section>
    </div>
  );
}
