import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { InfoView, loadInfo } from "@/views/info";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).helpTitle, alternates: { canonical: "/info" } };
}

export default async function Info() {
  const site = await getSite();
  return <InfoView site={site} data={await loadInfo(site)} />;
}
