import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CatalogDown } from "@/catalog";
import { CatalogDownNote } from "@/components/catalog-down";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { loadTitle } from "@/lib/title-data";
import { WatchView } from "@/views/watch";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ s?: string; e?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const site = await getSite();
  const found = await loadTitle(site, (await params).id).catch(() => null);
  return { title: found ? `${wordsFor(site.language).watch}: ${found.title.name}` : undefined, robots: { index: false } };
}

export default async function WatchPage({ params, searchParams }: Props) {
  const site = await getSite();
  const [{ id }, { s, e }] = await Promise.all([params, searchParams]);
  const found = await loadTitle(site, id, s).catch((err) => (err instanceof CatalogDown ? ("down" as const) : Promise.reject(err)));
  if (found === "down") return <div className="pt-[var(--hdr)]"><h1 className="sr-only" dir="auto">{site.name}</h1><CatalogDownNote language={site.language} /></div>;
  if (!found) notFound();
  return <WatchView site={site} id={id} found={found} e={e} />;
}
