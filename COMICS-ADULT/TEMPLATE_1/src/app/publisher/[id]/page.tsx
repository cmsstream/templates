import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { publishers } from "@/catalog";
import { DirectoryView, type DirParams } from "@/components/cf/directory-view";
import { Pic } from "@/components/cf/pic";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<DirParams> };

const find = async (id: string) => (await publishers().catch(() => null))?.find((p) => p.id === id) ?? null;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await find((await params).id);
  return found ? { title: found.name, description: found.text || undefined, alternates: { canonical: `/publisher/${found.id}` } } : { robots: { index: false } };
}

export default async function PublisherPage({ params, searchParams }: Props) {
  const { id } = await params;
  const site = await getSite();
  const w = myWords(site.language);
  const found = await find(id);
  if (!found) notFound();
  return (
    <div className="cf-stack">
      <header className="cf-pagehead cf-pubhead">
        {found.image && <span className="cf-panel cf-pubhead-pic"><Pic src={found.image} alt="" ratio="1 / 1" width={96} height={96} position="center" className="cf-contain" /></span>}
        <div className="min-w-0">
          <p className="cf-label">{w.publisher}</p>
          <h1 dir="auto">{found.name}</h1>
          {found.text && <p className="cf-bubble" dir="auto">{found.text}</p>}
        </div>
      </header>
      <DirectoryView site={site} base={`/publisher/${found.id}`} params={await searchParams} fixedMaker={found.id} />
    </div>
  );
}
