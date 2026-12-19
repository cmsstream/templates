import type { Metadata } from "next";
import { Directory } from "@/components/directory";
import { getSite } from "@/kit/cms";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).channels, alternates: { canonical: "/channels" } };
}

export default async function Page({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return <Directory kind="channel" raw={await searchParams} />;
}
