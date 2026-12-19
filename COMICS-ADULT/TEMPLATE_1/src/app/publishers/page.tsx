import type { Metadata } from "next";
import Link from "next/link";
import { publishers, type Publisher } from "@/catalog";
import { Pic } from "@/components/cf/pic";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  const w = myWords((await getSite()).language);
  return { title: w.publishers, description: w.publishersHelp, alternates: { canonical: "/publishers" } };
}

export default async function Publishers() {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language);
  const list: Publisher[] | null = await publishers().catch(() => null);
  return (
    <div className="cf-stack">
      <header className="cf-pagehead"><h1>{w.publishers}</h1><p className="cf-bubble">{w.publishersHelp}</p></header>
      {!list ? (
        <div className="cf-panel cf-bubble cf-empty" role="status"><p>{t.noCatalog}</p><Link className="cf-btn" href="/publishers">{t.retry}</Link></div>
      ) : list.length === 0 ? (
        <div className="cf-panel cf-bubble cf-empty" role="status"><p>{w.noPublishers}</p></div>
      ) : (
        <ul className="cf-pubgrid">
          {list.map((p) => (
            <li key={p.id} className="cf-panel cf-pubcard">
              <Link href={`/publisher/${p.id}`} className="cf-pubcard-pic" tabIndex={-1} aria-label={p.name}>
                <Pic src={p.image} alt="" ratio="1 / 1" width={160} height={160} position="center" className="cf-contain" />
              </Link>
              <div className="min-w-0">
                <h2><Link href={`/publisher/${p.id}`} title={p.name} dir="auto">{p.name}</Link></h2>
                {p.text && <p className="cf-clamp-3 cf-muted" dir="auto">{p.text}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
