import type { Metadata } from "next";
import Link from "next/link";
import { Cover } from "@/components/lib/media";
import { SeriesView } from "@/components/lib/series-view";
import { context } from "@/lib/context";
import { one, type SP } from "@/lib/params";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const { t } = await context();
  const q = one(await searchParams, "q").slice(0, 60);
  return { title: q ? `${t.searchResultsFor} ${q}` : t.search, robots: { index: false } };
}

/** Grouped results: the publishers that match, then the series (with filters, sort and pages). All state is in the address. */
export default async function SearchPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const { t, w } = await context();
  const q = one(sp, "q").trim().slice(0, 80);
  return (
    <SeriesView
      path="/search" sp={sp} heading={q ? `${t.searchResultsFor} “${q}”` : t.search} sectionTitle={w.series}
      before={(all) => {
        const found = q ? all.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())) : all;
        if (!found.length) return null;
        return (
          <section aria-labelledby="publishers-section" className="lb-section">
            <h2 id="publishers-section" className="lb-section-title">{w.publishers}</h2>
            <ul className="lb-pubs">
              {found.map((p) => (
                <li key={p.id}>
                  <Link href={`/library/${p.id}`} className="lb-pub">
                    <span className="lb-pub-pic"><Cover src={p.image} alt="" width={48} height={48} className="lb-lib-img" /></span>
                    <span className="lb-pub-text"><span dir="auto">{p.name}</span>{p.text && <small dir="auto">{p.text}</small>}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        );
      }}
    />
  );
}
