import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { channel } from "@/catalog";
import { EntityHead } from "@/components/entity-head";
import { EntityVideos } from "@/components/entity-videos";
import { Unavailable } from "@/components/states";
import { getSite } from "@/kit/cms";
import type { SP } from "@/lib/params";
import { textFor } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await channel((await params).id).catch(() => null);
  return found ? { title: found.name, description: found.text.slice(0, 160) || undefined } : { robots: { index: false } };
}

export default async function ChannelPage({ params, searchParams }: Props) {
  const site = await getSite();
  const { id } = await params;
  let found;
  try {
    found = await channel(id);
  } catch {
    return <Unavailable t={textFor(site.language)} retry={`/channel/${id}`} heading={textFor(site.language).channels} />;
  }
  if (!found) notFound();
  return (
    <>
      <EntityHead name={found.name} image={found.image} text={found.text} />
      <EntityVideos site={site} base={`/channel/${id}`} filter={{ maker: id }} sp={await searchParams} />
    </>
  );
}
