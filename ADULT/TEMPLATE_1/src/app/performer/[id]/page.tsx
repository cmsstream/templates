import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { performer } from "@/catalog";
import { EntityHead } from "@/components/entity-head";
import { EntityVideos } from "@/components/entity-videos";
import { Unavailable } from "@/components/states";
import { getSite } from "@/kit/cms";
import type { SP } from "@/lib/params";
import { textFor } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await performer((await params).id).catch(() => null);
  return found ? { title: found.name, description: found.text.slice(0, 160) || undefined } : { robots: { index: false } };
}

export default async function PerformerPage({ params, searchParams }: Props) {
  const site = await getSite();
  const { id } = await params;
  let found;
  try {
    found = await performer(id);
  } catch {
    return <Unavailable t={textFor(site.language)} retry={`/performer/${id}`} heading={textFor(site.language).performers} />;
  }
  if (!found) notFound();
  return (
    <>
      <EntityHead name={found.name} image={found.image} text={found.text} square />
      <EntityVideos site={site} base={`/performer/${id}`} filter={{ person: id }} sp={await searchParams} />
    </>
  );
}
