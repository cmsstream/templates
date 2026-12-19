import type { Metadata } from "next";
import { Directory } from "@/components/directory";
import { getSite } from "@/kit/cms";
import { type SP } from "@/lib/params";
import { textFor } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: textFor((await getSite()).language).performers, alternates: { canonical: "/performers" } };
}

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";

export default async function Performers({ searchParams }: { searchParams: Promise<SP> }) {
  const site = await getSite();
  const sp = await searchParams;
  const letter = /^[A-Za-z]$/.test(one(sp.letter)) ? one(sp.letter).toUpperCase() : "";
  const page = Math.min(2000, Math.max(1, Math.trunc(Number(one(sp.page))) || 1));
  return (
    <>
      <h1 className="mb-3 text-xl font-extrabold md:text-2xl">{textFor(site.language).performers}</h1>
      <Directory kind="performers" language={site.language} base="/performers" q={one(sp.q).trim().slice(0, 100)} letter={letter} page={page} tools />
    </>
  );
}
