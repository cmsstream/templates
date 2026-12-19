import type { Metadata } from "next";
import { publishers } from "@/catalog";
import { Empty, PageBand, Pager, PublisherTile } from "@/components/cards";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { href, pageOf } from "@/lib/format";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).publishers };
}

export default async function Publishers({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language);
  const page = pageOf((await searchParams).page);
  const items = await publishers(page).catch(() => null);
  const hrefFor = (n: number) => href("/publishers", { page: n > 1 ? n : undefined });
  return (
    <>
      <PageBand title={w.publishers} text={w.menuPublishersDesc} />
      <div className="cx-wrap cx-section">
        {!items ? <Empty text={t.noCatalog} link={hrefFor(page)} label={t.retry} />
          : items.length === 0 ? <Empty text={t.nothing} link="/publishers" label={w.publishers} />
          : <ul className="cx-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(11rem, 1fr))" }}>
            {items.map((p) => <li key={p.id}><PublisherTile p={p} /></li>)}
          </ul>}
        <Pager page={page} hasNext={(items?.length ?? 0) >= 60} hrefFor={hrefFor} previous={t.previous} next={t.next} />
      </div>
    </>
  );
}
