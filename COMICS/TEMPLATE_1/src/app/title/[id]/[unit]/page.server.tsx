import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getSite } from "@/kit/cms";
import { loadIssue, IssueView } from "@/views/issue";

type Props = { params: Promise<{ id: string; unit: string }>; searchParams: Promise<{ read?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const data = await loadIssue(await getSite(), id, unit).catch(() => null);
  if (!data || data === "down") return { robots: { index: false } };
  return { title: `${data.series.name} #${data.found.number}`, description: data.found.text.slice(0, 160) || undefined, alternates: { canonical: `/title/${id}/${unit}` } };
}

export default async function IssuePage({ params, searchParams }: Props) {
  const { id, unit } = await params;
  const read = (await searchParams).read === "1";
  const site = await getSite();
  const data = await loadIssue(site, id, unit);
  if (!data) notFound();
  return <IssueView site={site} id={id} unit={unit} data={data} read={read} />;
}
