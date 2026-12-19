import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { facets, list, publishers } from "@/catalog";
import { Empty, PageBand, Pager, SeriesCard } from "@/components/cards";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { href, pageOf } from "@/lib/format";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ sort?: string; page?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const pub = (await publishers(1).catch(() => [])).find((p) => p.id === id);
  return { title: pub?.name ?? myWords((await getSite()).language).publisher };
}

/** The series of one publisher. */
export default async function PublisherPage({ params, searchParams }: Props) {
  const { id } = await params;
  if (!/^\d{1,9}$/.test(id)) notFound();
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language), language = site.language;
  const p = await searchParams;
  const filters = await facets(site).catch(() => null);
  const sorts = filters?.sorts ?? [];
  const sort = sorts.includes(p.sort ?? "") ? p.sort! : "updated";
  const page = pageOf(p.page);
  const [found, pubs] = await Promise.all([list(site, { maker: id, sort, page, perPage: 30 }).catch(() => null), publishers(1).catch(() => [])]);
  const pub = pubs.find((x) => x.id === id);
  const name = pub?.name ?? found?.items[0]?.maker?.name ?? w.publisher;
  const sortWord: Record<string, string> = {
    updated: t.sortRecentlyUpdated, newest: t.sortRecentlyAdded, az: t.sortNameAZ, za: w.sortNameZA, oldest: w.sortOldestAdded,
  };
  const hrefFor = (n: number) => href(`/publishers/${id}`, { sort, page: n > 1 ? n : undefined });
  return (
    <>
      <PageBand kicker={w.publisher} title={name} text={pub?.text}>
        {pub?.image && <img src={pub.image} alt="" width={96} height={96} className="mb-2 h-16 w-auto bg-[var(--cx-on-dark)] p-1" loading="lazy" />}
      </PageBand>
      <div className="cx-wrap cx-section">
        <div className="mb-6 flex flex-wrap items-center gap-3">
          <span className="cx-display">{t.sort}</span>
          <ul className="cx-chips">
            {sorts.map((s) => <li key={s}><Link href={href(`/publishers/${id}`, { sort: s })} aria-current={s === sort ? "true" : undefined}>{sortWord[s] ?? s}</Link></li>)}
          </ul>
        </div>
        {!found ? <Empty text={t.noCatalog} link={hrefFor(page)} label={t.retry} />
          : found.items.length === 0 ? <Empty text={t.nothing} link="/publishers" label={w.publishers} />
          : <ul className="cx-grid">{found.items.map((s) => <li key={s.id}><SeriesCard title={s} language={language} w={w} /></li>)}</ul>}
        <Pager page={page} hasNext={!!found?.hasNext} hrefFor={hrefFor} previous={t.previous} next={t.next} />
      </div>
    </>
  );
}
