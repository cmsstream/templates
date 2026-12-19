import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { performer as ask } from "@/catalog";
import { EntityPage } from "@/components/entity-page";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const found = await ask((await params).id).catch(() => null);
  return found ? { title: found.name, alternates: { canonical: `/performer/${found.id}` } } : { robots: { index: false } };
}

export default async function Page({ params, searchParams }: Props) {
  const { id } = await params;
  const found = await ask(id).catch(() => undefined);
  if (found === null) notFound();
  if (!found) return <EntityPage kind="performer" entity={{ id, name: id, image: "", text: "" }} raw={await searchParams} base={`/performer/${id}`} />;
  return <EntityPage kind="performer" entity={found} raw={await searchParams} base={`/performer/${found.id}`} />;
}
