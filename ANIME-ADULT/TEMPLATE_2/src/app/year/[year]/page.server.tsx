import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { context } from "@/lib/page";
import type { Params } from "@/lib/params";
import { fill } from "@/lib/words";
import { BrowseView, loadYear, yearFrame, yearFrom } from "@/views/browse";

type Props = { params: Promise<{ year: string }>; searchParams: Promise<Params> };

const yearOf = async (props: Props) => yearFrom((await props.params).year);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const year = await yearOf(props);
  if (!year) return { robots: { index: false } };
  const { w } = await context();
  return { title: fill(w.releasedIn, { year }), alternates: { canonical: `/year/${year}` } };
}

export default async function YearPage(props: Props) {
  const year = await yearOf(props);
  if (!year) notFound();
  const { site } = await context();
  return <BrowseView site={site} data={await loadYear(site, year, await props.searchParams)} {...yearFrame(site, year)} />;
}
