import type { Metadata } from "next";
import Link from "next/link";
import { Directory } from "@/components/directory";
import { VideoBrowser } from "@/components/video-browser";
import { getSite } from "@/kit/cms";
import { href, parseBrowse, type Kind, type SP } from "@/lib/params";
import { textFor } from "@/lib/words";

export async function generateMetadata({ searchParams }: { searchParams: Promise<SP> }): Promise<Metadata> {
  const { q } = parseBrowse(await searchParams);
  const t = textFor((await getSite()).language);
  return { title: q ? `${t.results} “${q}”` : t.search, robots: { index: false } };
}

export default async function Search({ searchParams }: { searchParams: Promise<SP> }) {
  const site = await getSite();
  const t = textFor(site.language);
  const b = parseBrowse(await searchParams);
  const tabs: { kind: Kind; label: string }[] = [
    { kind: "videos", label: t.videos }, { kind: "channels", label: t.channels }, { kind: "performers", label: t.performers },
  ];
  const kindTitle = b.type === "videos" ? t.videos : b.type === "channels" ? t.channels : t.performers;
  return (
    <>
      <h1 className="mb-3 text-xl font-extrabold md:text-2xl">{b.q ? `${t.results} “${b.q}”` : kindTitle}</h1>
      <nav aria-label={t.searchIn} className="mb-4 flex gap-1 border-b border-border">
        {tabs.map((tab) => (
          <Link
            key={tab.kind} href={href("/search", { q: b.q, type: tab.kind === "videos" ? "" : tab.kind })} aria-current={b.type === tab.kind ? "page" : undefined}
            className={`-mb-px inline-flex min-h-11 items-center border-b-[3px] px-4 text-sm font-extrabold uppercase tracking-wide md:min-h-10 ${b.type === tab.kind ? "border-[var(--brand)] text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >{tab.label}</Link>
        ))}
      </nav>
      {b.type === "videos" ? (
        <VideoBrowser site={site} base="/search" b={b} />
      ) : (
        <Directory kind={b.type} language={site.language} base="/search" q={b.q} letter="" page={b.page} keep={{ type: b.type }} />
      )}
    </>
  );
}
