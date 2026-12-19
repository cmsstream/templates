import type { Metadata } from "next";
import Link from "next/link";
import { Browse, type BrowseParams } from "@/components/browse";
import { PageHead } from "@/components/page-head";
import { getSite } from "@/kit/cms";
import { decadeText, decades } from "@/lib/format";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).films };
}

export default async function Films({ searchParams }: { searchParams: Promise<BrowseParams> }) {
  const site = await getSite();
  const w = myWords(site.language);
  return (
    <>
      <PageHead title={w.films}>
        <nav aria-label={w.byDecade} className="mag-seasons">
          <span className="mag-small-caps">{w.byDecade}</span>
          {decades().map((d) => <Link key={d} href={`/decade/${d}`} className="mag-link mag-num">{decadeText(d, w)}</Link>)}
        </nav>
      </PageHead>
      <Browse site={site} base="/films" query={{}} params={await searchParams} fixedKind="MOVIE" />
    </>
  );
}
