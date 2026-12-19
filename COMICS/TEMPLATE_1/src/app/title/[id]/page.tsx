import { BookOpen, Flag } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, pathOf } from "@/catalog";
import { CharacterCard, Empty, IssueCard, PageBand, SectionHead, SeriesCard } from "@/components/cards";
import { Cover } from "@/components/cover";
import { FavButton } from "@/components/fav-button";
import { Shelf } from "@/components/shelf";
import { Track } from "@/components/track";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { href, issueSort, numberText } from "@/lib/format";
import { fill, myWords, roleWord } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ order?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function SeriesPage({ params, searchParams }: Props) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language), language = site.language;
  const { id } = await params;
  const order = (await searchParams).order === "newest" ? "newest" : "oldest";
  let title;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return <><PageBand title={t.noCatalog} /><div className="cx-wrap cx-section"><Link href={pathOf({ id })} className="cx-btn">{t.retry}</Link></div></>;
  }
  if (!title) notFound();

  const credits = title.people.filter((x) => x.role !== "character");
  const heroes = title.people.filter((x) => x.role === "character");
  const sorted = [...title.units].sort((a, b) => issueSort(a.number) - issueSort(b.number) || a.date.localeCompare(b.date));
  const units = order === "newest" ? sorted.reverse() : sorted;
  const first = [...title.units].sort((a, b) => issueSort(a.number) - issueSort(b.number))[0];
  const facts = [
    title.year ? fill(w.sinceYear, { n: title.year }) : "",
    title.count ? fill(w.issueCount, { n: numberText(title.count, language) }) : "",
  ].filter(Boolean);

  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
      <Track id={title.id} title={title.name} poster={title.cover} path={pathOf(title)} />
      <section className="cx-dark cx-cut-b" aria-labelledby="series-title">
        <div className="cx-wrap cx-series-head">
          <div className="cx-series-grid">
            <div><div className="cx-series-cover"><Cover src={title.cover} alt={title.name} eager width={300} height={450} /></div></div>
            <div className="min-w-0">
              {title.maker && <Link href={`/publishers/${title.maker.id}`} className="cx-kicker"><span dir="auto">{title.maker.name}</span></Link>}
              <h1 id="series-title" className="cx-display" dir="auto">{title.name}</h1>
              {facts.length > 0 && <ul className="cx-facts">{facts.map((f) => <li key={f}>{f}</li>)}</ul>}
              {title.text && <p className="cx-prose cx-muted m-0 mb-5 cx-clamp-4" dir="auto">{title.text}</p>}
              <div className="flex flex-wrap gap-3">
                {first && <Link href={`/title/${title.id}/${first.id}?read=1`} className="cx-btn"><BookOpen size={18} aria-hidden="true" />{w.readNow}</Link>}
                <FavButton id={title.id} title={title.name} poster={title.cover} />
                <Link href={`/report?title=${title.catalogId}&catalog=${title.catalog}`} className="cx-btn cx-btn-ghost"><Flag size={16} aria-hidden="true" />{t.report}</Link>
              </div>
              {credits.length > 0 && (
                <div className="mt-6 max-w-xl">
                  <h2 className="cx-display mb-2 text-xl">{w.creators}</h2>
                  <table className="cx-table">
                    <caption className="sr-only">{w.credits}</caption>
                    <tbody>
                      {credits.map((c) => <tr key={c.id + c.role}><th scope="row">{roleWord(w, c.role)}</th><td dir="auto">{c.name}</td></tr>)}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <section className="cx-wrap cx-section" aria-labelledby="issues-title">
        <div className="cx-sechead">
          <h2 id="issues-title" className="cx-head">{w.issues}</h2>
          {title.units.length > 1 && (
            <div className="cx-switch" role="group" aria-label={t.sort}>
              <Link href={href(pathOf(title), { order: "newest" })} aria-current={order === "newest" ? "true" : undefined} replace>{w.newestFirst}</Link>
              <Link href={pathOf(title)} aria-current={order === "oldest" ? "true" : undefined} replace>{w.oldestFirst}</Link>
            </div>
          )}
        </div>
        {units.length > 0
          ? <ul className="cx-grid">{units.map((u) => <li key={u.id}><IssueCard issue={u} seriesId={title.id} language={language} w={w} showSeries={false} /></li>)}</ul>
          : <Empty text={w.noIssues} />}
      </section>

      {heroes.length > 0 && (
        <section className="cx-dark cx-cut-tb cx-section" aria-labelledby="series-chars">
          <div className="cx-wrap">
            <div className="cx-sechead"><h2 id="series-chars" className="cx-head">{t.characters}</h2></div>
            <Shelf prev={t.previousSlide} next={t.nextSlide} label={t.characters} wide>
              {heroes.map((c) => <li key={c.id}><CharacterCard c={{ name: c.name, image: c.image, maker: "", count: 0 }} w={w} language={language} /></li>)}
            </Shelf>
          </div>
        </section>
      )}

      {title.recommended.length > 0 && (
        <section className="cx-wrap cx-section">
          <SectionHead title={fill(w.moreFrom, { name: title.maker?.name ?? w.publisher })} href={title.maker ? `/publishers/${title.maker.id}` : undefined} more={w.seeAll} />
          <Shelf prev={t.previousSlide} next={t.nextSlide} label={w.moreFrom.replace("{name}", title.maker?.name ?? "")}>
            {title.recommended.map((s) => <li key={s.id}><SeriesCard title={s} language={language} w={w} /></li>)}
          </Shelf>
        </section>
      )}
    </>
  );
}
