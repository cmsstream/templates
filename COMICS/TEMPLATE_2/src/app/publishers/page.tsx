import type { Metadata } from "next";
import Link from "next/link";
import { publishers } from "@/catalog";
import { PublisherMark } from "@/components/cover";
import { Down } from "@/components/down";
import { Pager } from "@/components/pager";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).publishers, alternates: { canonical: "/publishers" } };
}

const PER = 60; // the catalog gives 60 publishers a page

export default async function Publishers({ searchParams }: { searchParams: Promise<{ page?: string }> }) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language);
  const page = Math.max(1, Math.min(100, Number((await searchParams).page) || 1));
  const list = await publishers(page).catch(() => null);
  return (
    <>
      <h1 className="text-2xl font-extrabold md:text-4xl">{w.publishers}</h1>
      <p className="mt-1 text-muted-foreground">{w.publishersHelp}</p>
      {!list ? <Down message={t.noCatalog} retry={t.retry} href={page > 1 ? `/publishers?page=${page}` : "/publishers"} /> : (
        <ul className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {list.map((p) => (
            <li key={p.id}>
              <Link href={`/publisher/${p.id}`} className="gc-panel flex h-full items-center gap-4 p-4 transition hover:-translate-y-0.5">
                <span className="grid h-16 w-16 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-secondary text-xl font-bold">
                  <PublisherMark name={p.name} logo={p.image} big />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-bold" title={p.name} dir="auto">{p.name}</span>
                  {p.text && <span className="mt-0.5 line-clamp-2 text-sm text-muted-foreground" dir="auto">{p.text}</span>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {list && <Pager path="/publishers" params={{}} page={page} hasNext={list.length >= PER} pages={null} t={t} />}
    </>
  );
}
