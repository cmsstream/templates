import { BookOpen, Flag, LayoutGrid, List, ArrowDownUp } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { CatalogDown, details, pathOf, type Details } from "@/catalog";
import { isBlocked } from "@/catalog/safety";
import { Credits, Facts, Tags } from "@/components/lib/detail";
import { Fold } from "@/components/lib/fold";
import { Cover } from "@/components/lib/media";
import { IssueCard } from "@/components/lib/poster";
import { Remember } from "@/components/lib/remember";
import { SaveButton } from "@/components/lib/save-button";
import { Shelf } from "@/components/lib/shelf";
import { PosterCard } from "@/components/lib/poster";
import { Down } from "@/components/lib/state";
import { Toolbar } from "@/components/lib/toolbar";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { context } from "@/lib/context";
import { formatDate, formatNumber } from "@/lib/format";
import { fill, href, one, type SP } from "@/lib/params";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

/** A series: poster, facts, actions, description, credits, then its issues as a poster grid or a list. */
export default async function TitlePage({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  const { site, t, w, lang } = await context();
  let title: Details | null = null;
  let down = false;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    down = true;
  }
  if (down) {
    return (
      <>
        <Toolbar t={t} w={w} lang={lang} title={w.series} back={{ href: "/series", label: w.allSeries }} />
        <div className="lb-page"><Down text={t.noCatalog} retry={t.retry} href={`/title/${id}`} /></div>
      </>
    );
  }
  if (!title) notFound();
  const units = title.units.filter((u) => !isBlocked([u.name, u.text], []));
  if (one(sp, "read") === "first" && units[0]) redirect(`/title/${id}/${units[0].id}?read=1`);

  const order = one(sp, "order") === "desc" ? "desc" : "asc";
  const view = one(sp, "view") === "list" ? "list" : "grid";
  const shown = order === "desc" ? [...units].reverse() : units;
  const own = `/title/${id}`;
  const keep = { order: order === "desc" ? "desc" : "", view: view === "list" ? "list" : "" };
  const maker = title.maker;
  const series = { id: title.id, name: title.name, catalog: title.catalog, catalogId: title.catalogId };
  const item = { id: title.id, title: title.name, poster: title.cover };
  const characters = title.people.filter((p) => p.role === "character");

  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
      <Remember id={title.id} title={title.name} poster={title.cover} path={own} onlyIfNew />
      <Toolbar t={t} w={w} lang={lang} title={title.name} heading={false} back={{ href: maker ? `/library/${maker.id}` : "/series", label: maker?.name ?? w.allSeries }} />
      <div className="lb-page">
        <section className="lb-detail">
          <div className="lb-detail-cover"><div className="lb-cover"><Cover src={title.cover} alt={title.name} eager width={400} height={600} /></div></div>
          <div className="lb-detail-body">
            <h1 className="lb-detail-title" dir="auto">{title.name}</h1>
            <Facts rows={[
              { key: "also", label: w.alsoKnownAs, value: title.otherNames.slice(0, 3).join(", ") },
              { key: "publisher", label: w.publisher, value: maker ? <Link href={`/library/${maker.id}`} dir="auto">{maker.name}</Link> : "" },
              { key: "year", label: t.year, value: title.year ?? "" },
              { key: "issues", label: w.issues, value: typeof title.count === "number" ? formatNumber(title.count, lang) : units.length ? formatNumber(units.length, lang) : "" },
              { key: "updated", label: w.updated, value: formatDate(title.date, lang) },
            ]} />
            <div className="lb-actions">
              {units[0] && <Link href={`${own}?read=first`} className="lb-btn" data-primary><BookOpen size={16} aria-hidden="true" />{w.readFirst}</Link>}
              <SaveButton item={item} label={w.save} savedLabel={w.saved} />
              <Link href={href("/report", { title: title.catalogId, catalog: title.catalog })} className="lb-btn"><Flag size={16} aria-hidden="true" /><span className="lb-btn-text">{w.reportShort}</span></Link>
            </div>
            {title.text && <Fold text={title.text} more={t.showMore} less={w.showLess} />}
            <Credits people={title.people} title={w.creators} fallback={w.creator} />
            <Tags title={t.characters} items={characters.slice(0, 18).map((p) => ({ id: p.id, name: p.name }))} />
          </div>
        </section>

        <section id="issues" className="lb-section" aria-labelledby="issues-title">
          <div className="lb-section-bar">
            <h2 id="issues-title" className="lb-section-title">{w.issues}</h2>
            <span className="lb-badge">{formatNumber(units.length, lang)}</span>
            <span className="lb-grow" />
            <Link href={`${href(own, { ...keep, order: order === "desc" ? "" : "desc" })}#issues`} className="lb-btn">
              <ArrowDownUp size={16} aria-hidden="true" /><span className="lb-btn-text">{order === "desc" ? w.orderNewest : w.orderOldest}</span>
            </Link>
            <div className="lb-seg" role="group" aria-label={w.view}>
              <Link href={`${href(own, { ...keep, view: "" })}#issues`} className="lb-ib" aria-label={w.gridView} title={w.gridView} aria-current={view === "grid" ? "true" : undefined}><LayoutGrid size={18} aria-hidden="true" /></Link>
              <Link href={`${href(own, { ...keep, view: "list" })}#issues`} className="lb-ib" aria-label={w.listView} title={w.listView} aria-current={view === "list" ? "true" : undefined}><List size={18} aria-hidden="true" /></Link>
            </div>
          </div>
          {shown.length === 0 && <p className="lb-muted">{w.noIssuesHere}</p>}
          {shown.length > 0 && view === "grid" && (
            <ul className="lb-grid">
              {shown.map((unit, i) => (
                <li key={unit.id}><IssueCard unit={unit} series={series} w={w} date={formatDate(unit.date, lang)} showSeries={false} eager={i < 6} /></li>
              ))}
            </ul>
          )}
          {shown.length > 0 && view === "list" && (
            <ol className="lb-rows">
              {shown.map((unit) => (
                <li key={unit.id} className="lb-row">
                  <Link href={`/title/${id}/${unit.id}`} className="lb-row-main">
                    <span className="lb-row-pic"><Cover src={unit.image} alt="" width={40} height={60} /></span>
                    <span className="lb-row-num">#{unit.number}</span>
                    <span className="lb-row-name">{unit.name || fill(w.issueNumber, { n: unit.number })}</span>
                    <span className="lb-row-date">{formatDate(unit.date, lang)}</span>
                  </Link>
                  <Link href={`/title/${id}/${unit.id}?read=1`} className="lb-ib" aria-label={`${w.read} #${unit.number}`} title={w.read}><BookOpen size={18} aria-hidden="true" /></Link>
                </li>
              ))}
            </ol>
          )}
        </section>

        {title.recommended.length > 0 && (
          <Shelf title={w.moreFromPublisher} previous={t.previousSlide} next={t.nextSlide}>
            {title.recommended.map((other) => <li key={other.id} className="lb-shelf-item"><PosterCard title={other} w={w} /></li>)}
          </Shelf>
        )}
      </div>
    </>
  );
}
