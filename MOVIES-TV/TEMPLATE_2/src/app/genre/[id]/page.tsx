import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogDown, facets } from "@/catalog";
import { Browse, type BrowseParams } from "@/components/browse";
import { Down } from "@/components/empty";
import { PageHead } from "@/components/page-head";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<BrowseParams> };

async function genreName(id: string, kind: string, site: Awaited<ReturnType<typeof getSite>>) {
  const f = await facets(site);
  return (kind === "TV" ? f.tvGenres : f.genres).find((g) => g.id === id)?.name ?? null;
}

export async function generateMetadata({ params, searchParams }: Props): Promise<Metadata> {
  const name = await genreName((await params).id, (await searchParams).kind ?? "", await getSite()).catch(() => null);
  return name ? { title: name } : {};
}

export default async function Genre({ params, searchParams }: Props) {
  const { id } = await params;
  const sp = await searchParams;
  if (!/^\d{1,6}$/.test(id)) notFound();
  const site = await getSite();
  let name: string | null;
  try {
    name = await genreName(id, sp.kind ?? "", site);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return <><PageHead title={myWords(site.language).genreWord} /><Down t={wordsFor(site.language)} href={`/genre/${id}`} /></>;
  }
  if (!name) notFound();
  return (
    <>
      <PageHead eyebrow={myWords(site.language).genreWord} title={name} />
      <Browse site={site} base={`/genre/${id}`} query={{ genres: [id] }} params={sp} />
    </>
  );
}
