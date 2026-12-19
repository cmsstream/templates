import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { details, issue } from "@/catalog";
import { getSite } from "@/kit/cms";
import { issueNumber } from "@/lib/cf";
import { loadReader, ReaderView } from "@/views/reader";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const [series, one] = await Promise.all([details(await getSite(), id).catch(() => null), issue(unit).catch(() => null)]);
  if (!series || !one) return { robots: { index: false } };
  return { title: `${series.name} ${issueNumber(one.number)}`.trim(), robots: { index: false } };
}

export default async function Reader({ params }: Props) {
  const site = await getSite();
  const { id, unit } = await params;
  const data = await loadReader(site, id, unit);
  if (!data) notFound();
  return <ReaderView site={site} id={id} unit={unit} data={data} />;
}
