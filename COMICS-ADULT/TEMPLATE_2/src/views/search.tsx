import Link from "@/components/link";
import { Cover } from "@/components/lib/media";
import type { Site } from "@/kit/cms";
import { one, type SP } from "@/lib/params";
import { siteWords } from "@/lib/site-words";
import { SeriesView, type SeriesData } from "./series";

/** Grouped results: the publishers that match, then the series (with filters, sort and pages). All state is in the address. */
export function SearchView({ site, sp, data }: { site: Site; sp: SP; data: SeriesData }) {
  const { t, w } = siteWords(site);
  const q = one(sp, "q").trim().slice(0, 80);
  return (
    <SeriesView
      site={site} data={data} path="/search" heading={q ? `${t.searchResultsFor} “${q}”` : t.search} sectionTitle={w.series}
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
