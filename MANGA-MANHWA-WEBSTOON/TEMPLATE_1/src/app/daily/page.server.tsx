import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { DailyView, loadDaily, type DailySearch } from "@/views/daily";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).discover };
}

export default async function Daily({ searchParams }: { searchParams: Promise<DailySearch> }) {
  const site = await getSite();
  return <DailyView site={site} data={await loadDaily(site, await searchParams)} />;
}
