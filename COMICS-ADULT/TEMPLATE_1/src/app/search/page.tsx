import type { Metadata } from "next";
import { DirectoryView, type DirParams } from "@/components/cf/directory-view";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export const metadata: Metadata = { robots: { index: false } };

export default async function Search({ searchParams }: { searchParams: Promise<DirParams> }) {
  const site = await getSite();
  const t = wordsFor(site.language);
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 80);
  return (
    <div className="cf-stack">
      <header className="cf-pagehead"><h1>{q ? <>{t.results} <q>{q}</q></> : t.search}</h1></header>
      <DirectoryView site={site} base="/search" params={params} />
    </div>
  );
}
