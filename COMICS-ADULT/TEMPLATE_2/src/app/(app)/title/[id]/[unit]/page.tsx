import { BookOpen, ChevronLeft, ChevronRight, Flag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, issue, type Details, type Issue } from "@/catalog";
import { isBlocked } from "@/catalog/safety";
import { Credits, Facts, Tags } from "@/components/lib/detail";
import { Fold } from "@/components/lib/fold";
import { Cover } from "@/components/lib/media";
import { Remember } from "@/components/lib/remember";
import { SaveButton } from "@/components/lib/save-button";
import { Down } from "@/components/lib/state";
import { Toolbar } from "@/components/lib/toolbar";
import { Reader } from "@/components/reader/reader";
import { getSite } from "@/kit/cms";
import { titleMetadata } from "@/kit/seo";
import { context } from "@/lib/context";
import { formatDate } from "@/lib/format";
import { fill, href, one, type SP } from "@/lib/params";

type Props = { params: Promise<{ id: string; unit: string }>; searchParams: Promise<SP> };

async function load(id: string, unit: string) {
  const site = await getSite();
  const [title, data] = await Promise.all([details(site, id), issue(unit)]);
  return { title, data };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const { title, data } = await load(id, unit).catch(() => ({ title: null, data: null }));
  if (!title || !data) return { robots: { index: false } };
  const name = `${title.name} #${data.number}`;
  return { ...titleMetadata(name, data.text, data.image || title.cover), alternates: { canonical: `/title/${id}/${unit}` } };
}

/** One issue: the same layout as a series (cover, facts, credits), previous and next in the toolbar. ?read=1 opens the reader. */
export default async function IssuePage({ params, searchParams }: Props) {
  const { id, unit } = await params;
  const sp = await searchParams;
  const { t, w, lang } = await context();
  let title: Details | null = null;
  let data: Issue | null = null;
  try {
    ({ title, data } = await load(id, unit));
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return (
      <>
        <Toolbar t={t} w={w} lang={lang} title={w.issue} back={{ href: `/title/${id}`, label: w.backToSeries }} />
        <div className="lb-page"><Down text={t.noCatalog} retry={t.retry} href={`/title/${id}/${unit}`} /></div>
      </>
    );
  }
  // The issue must belong to this series (an adult series, already checked by the catalog) and pass the same word check.
  const units = title?.units.filter((u) => !isBlocked([u.name, u.text], [])) ?? [];
  const at = units.findIndex((u) => u.id === unit);
  if (!title || !data || at < 0 || isBlocked([data.name, data.text], [])) notFound();

  const own = `/title/${id}/${unit}`;
  const number = `#${data.number}`;
  const heading = `${title.name} ${number}`;
  const cover = data.image || units[at].image;
  const prev = units[at - 1], next = units[at + 1];
  const reportHref = href("/report", { title: title.catalogId, catalog: title.catalog });
  const path = (u: { id: string }) => `/title/${id}/${u.id}`;

  if (one(sp, "read") === "1") {
    return (
      <>
        <Remember id={title.id} title={title.name} poster={cover || title.cover} path={`${own}?read=1`} unit={number} />
        <Reader
          w={w} series={title.name} label={data.name ? `${number} · ${data.name}` : number} backHref={own} reportHref={reportHref}
          prevHref={prev ? `${path(prev)}?read=1` : null} nextHref={next ? `${path(next)}?read=1` : null} pages={[]}
        />
      </>
    );
  }

  const factLabel: Record<string, string> = { pages: w.factPages, price: w.factPrice, rating: w.factRating };
  const arrow = { size: 20, "aria-hidden": true, className: "rtl:rotate-180" } as const;
  return (
    <>
      <Remember id={title.id} title={title.name} poster={cover || title.cover} path={`${own}?read=1`} unit={number} />
      <Toolbar t={t} w={w} lang={lang} title={heading} heading={false} back={{ href: `/title/${id}#issues`, label: w.backToSeries }}>
        {prev ? <Link href={path(prev)} className="lb-ib" aria-label={w.previousIssue} title={w.previousIssue}><ChevronLeft {...arrow} /></Link>
          : <span className="lb-ib" aria-disabled="true"><ChevronLeft {...arrow} /></span>}
        {next ? <Link href={path(next)} className="lb-ib" aria-label={w.nextIssue} title={w.nextIssue}><ChevronRight {...arrow} /></Link>
          : <span className="lb-ib" aria-disabled="true"><ChevronRight {...arrow} /></span>}
      </Toolbar>
      <div className="lb-page">
        <section className="lb-detail">
          <div className="lb-detail-cover"><div className="lb-cover"><Cover src={cover} alt={heading} eager width={400} height={600} /></div></div>
          <div className="lb-detail-body">
            <h1 className="lb-detail-title">{heading}{data.name && <small dir="auto">{data.name}</small>}</h1>
            <Facts rows={[
              { key: "series", label: w.series, value: <Link href={`/title/${id}`} dir="auto">{title.name}</Link> },
              { key: "number", label: w.issue, value: number },
              { key: "released", label: w.released, value: formatDate(data.date, lang) },
              { key: "publisher", label: w.publisher, value: title.maker ? <Link href={`/library/${title.maker.id}`} dir="auto">{title.maker.name}</Link> : "" },
              ...data.facts.map((fact) => ({ key: fact.key, label: factLabel[fact.key] ?? fact.key, value: fact.value })),
            ]} />
            <div className="lb-actions">
              <Link href={`${own}?read=1`} className="lb-btn" data-primary><BookOpen size={16} aria-hidden="true" />{w.read}</Link>
              <SaveButton item={{ id: title.id, title: title.name, poster: title.cover }} label={w.save} savedLabel={w.saved} />
              <Link href={reportHref} className="lb-btn"><Flag size={16} aria-hidden="true" /><span className="lb-btn-text">{w.reportShort}</span></Link>
            </div>
            {data.text && <Fold text={data.text} more={t.showMore} less={w.showLess} />}
            <Credits people={data.people} title={w.credits} fallback={w.creator} />
            <Tags title={t.characters} items={data.people.filter((p) => p.role === "character").map((p) => ({ id: p.id, name: p.name }))} />
            <Tags title={w.storyArcs} items={data.arcs} />
            <p className="lb-muted lb-small">{fill(w.issueOf, { n: at + 1, m: units.length })}</p>
          </div>
        </section>
      </div>
    </>
  );
}
