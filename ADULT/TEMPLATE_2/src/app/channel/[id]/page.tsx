import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { channel as ask } from "@/catalog";
import { EntityPage } from "@/components/entity-page";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await ask((await params).id).catch(() => null);
  return found ? { title: found.name, alternates: { canonical: `/channel/${found.id}` } } : { robots: { index: false } };
}

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const found = await ask(id).catch(() => undefined);
  if (found === null) notFound();
  if (!found) return <EntityPage kind="channel" entity={{ id, name: id, image: "", text: "" }} raw={await searchParams} base={`/channel/${id}`} />;
  return <EntityPage kind="channel" entity={found} raw={await searchParams} base={`/channel/${found.id}`} />;
}
