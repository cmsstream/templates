import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { list, publishers } from "@/catalog";
import { BrowseView, type BrowseParams } from "@/components/browse-view";
import { PublisherMark } from "@/components/cover";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { fill, myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<BrowseParams> };

async function profile(id: string) {
  const site = await getSite();
  if (!/^\d{1,9}$/.test(id)) return null;
  const [houses, first] = await Promise.all([publishers(1).catch(() => []), list(site, { maker: id, perPage: 1 }).catch(() => null)]);
  const known = houses.find((p) => p.id === id);
  const name = known?.name ?? first?.items[0]?.maker?.name ?? "";
  if (!name) return first === null ? { site, name: "", image: "", text: "" } : null; // catalog down: keep the frame
  return { site, name, image: known?.image ?? "", text: known?.text ?? "" };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await profile((await params).id);
  return found?.name ? { title: found.name, description: found.text || undefined } : { robots: { index: false } };
}

export default async function PublisherPage({ params, searchParams }: Props) {
  const { id } = await params;
  const found = await profile(id);
  if (!found) notFound();
  const { site, name, image, text } = found;
  const t = wordsFor(site.language), w = myWords(site.language);
  return (
    <>
      <header className="gc-panel mb-6 flex flex-wrap items-center gap-5 p-5 md:p-7">
        <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-secondary md:h-24 md:w-24"><PublisherMark name={name || "?"} logo={image} big /></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{w.publisher}</p>
          <h1 className="text-2xl font-extrabold md:text-4xl">{name || t.untitled}</h1>
          {text && <p className="mt-2 max-w-3xl text-muted-foreground" dir="auto">{text}</p>}
        </div>
      </header>
      <h2 className="mb-4 text-xl font-extrabold">{fill(w.seriesBy, { name: name || t.untitled })}</h2>
      <BrowseView site={site} path={`/publisher/${id}`} params={await searchParams} publisherId={id} />
    </>
  );
}
