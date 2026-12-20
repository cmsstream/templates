import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { TitleDown } from "@/views/title";
import { loadWatch, WatchView } from "@/views/watch";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ season?: string; episode?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  return title ? { title: `${title.name} · ${wordsFor((await getSite()).language).watch}`, robots: { index: false } } : { robots: { index: false } };
}

export default async function Watch({ params, searchParams }: Props) {
  const site = await getSite();
  const { id } = await params;
  const sp = await searchParams;
  const found = await loadWatch(site, id, sp.season);
  if (found === "down") return <TitleDown site={site} href={`/title/${id}/watch`} />;
  if (!found) notFound();
  return <WatchView data={found} language={site.language} episode={sp.episode} workers={site.proxy_workers ?? []} />;
}
