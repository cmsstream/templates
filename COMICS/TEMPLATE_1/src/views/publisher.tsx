import Link from "@/components/link";
import { facets, list, publishers } from "@/catalog";
import { Empty, PageBand, Pager, SeriesCard } from "@/components/cards";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { href, pageOf } from "@/lib/format";
import { myWords } from "@/lib/words";

export type PublisherParams = { sort?: string; page?: string };

/** The series of one publisher. Null: the ID is not valid (notFound). */
export async function loadPublisher(site: Site, id: string, p: PublisherParams) {
  if (!/^\d{1,9}$/.test(id)) return null;
  const filters = await facets(site).catch(() => null);
  const sorts = filters?.sorts ?? [];
  const sort = sorts.includes(p.sort ?? "") ? p.sort! : "updated";
  const page = pageOf(p.page);
  const [found, pubs] = await Promise.all([list(site, { maker: id, sort, page, perPage: 30 }).catch(() => null), publishers(1).catch(() => [])]);
  const pub = pubs.find((x) => x.id === id);
  return { id, sorts, sort, page, found, pub };
}
export type PublisherData = NonNullable<Awaited<ReturnType<typeof loadPublisher>>>;

export function PublisherView({ site, data }: { site: Site; data: PublisherData }) {
  const t = wordsFor(site.language), w = myWords(site.language), language = site.language;
  const { id, sorts, sort, page, found, pub } = data;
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
