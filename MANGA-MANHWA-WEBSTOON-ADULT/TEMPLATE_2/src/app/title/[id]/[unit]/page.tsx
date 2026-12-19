import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, pathOf } from "@/catalog";
import { ReaderStage, type ReaderPage } from "@/components/eh/reader-stage";
import { Track } from "@/components/eh/track";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const site = await getSite();
  const title = await details(site, id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { title: `${title.name} — ${myWords(site.language).chapterWord} ${decodeURIComponent(unit)}`, robots: { index: false } };
}

// Pages of the chapter. No source gives them yet: a later task fills this list.
const pagesOf = (): ReaderPage[] => [];

export default async function Reader({ params }: Props) {
  const site = await getSite();
  const t = wordsFor(site.language);
  const m = myWords(site.language);
  const { id, unit } = await params;
  const wanted = decodeURIComponent(unit);
  let title;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return (
      <div className="eh-index">
        <h1 className="eh-h1">{t.details}</h1>
        <div className="eh-box eh-pad eh-empty" role="status">
          <p>{t.noCatalog}</p>
          <Link href={`/title/${id}/${unit}`} className="eh-btn" prefetch={false}>{t.retry}</Link>
        </div>
      </div>
    );
  }
  const index = title ? title.units.findIndex((u) => u.id === wanted) : -1;
  if (!title || index < 0) notFound();
  const total = title.units.length;
  const at = (i: number) => `/title/${title.id}/${encodeURIComponent(title.units[i].id)}`;
  const current = title.units[index];
  const nav = (where: string) => (
    <nav className="eh-pager eh-read-nav" aria-label={`${m.chapters} (${where})`}>
      {index > 0 ? <Link href={at(0)} prefetch={false} rel="first">« {m.first}</Link> : <span aria-disabled="true">« {m.first}</span>}
      {index > 0 ? <Link href={at(index - 1)} prefetch={false} rel="prev">‹ {t.previousShort}</Link> : <span aria-disabled="true">‹ {t.previousShort}</span>}
      <strong aria-current="page">{index + 1} / {total}</strong>
      {index < total - 1 ? <Link href={at(index + 1)} prefetch={false} rel="next">{t.nextShort} ›</Link> : <span aria-disabled="true">{t.nextShort} ›</span>}
      {index < total - 1 ? <Link href={at(total - 1)} prefetch={false} rel="last">{m.last} »</Link> : <span aria-disabled="true">{m.last} »</span>}
      <Link href={pathOf(title)} prefetch={false} className="eh-back">{m.backToGallery}</Link>
    </nav>
  );
  return (
    <div className="eh-index eh-reader">
      <Track id={title.id} title={title.name} poster={title.cover} path={at(index)} unit={current.number} />
      <h1 className="eh-h1 eh-read-h1" title={title.name}>
        <Link href={pathOf(title)} prefetch={false} dir="auto">{title.name}</Link> — {m.chapterWord} {current.number}{current.name ? `: ${current.name}` : ""}
      </h1>
      <div className="eh-box eh-read-box">
        {nav("top")}
        <ReaderStage pages={pagesOf()} title={`${title.name} ${m.chapterWord} ${current.number}`} />
        {nav("bottom")}
      </div>
      <p className="eh-crumb">
        <Link className="eh-linkish" prefetch={false} href={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`}>{m.reportTitle}</Link>
      </p>
    </div>
  );
}
