import type { Metadata } from "next";
import Link from "next/link";
import { Play } from "lucide-react";
import { CatalogDown, list } from "@/catalog";
import type { Page, Title } from "@/catalog";
import { CatalogDownNote } from "@/components/catalog-down";
import { ListButton } from "@/components/list-button";
import { Pager } from "@/components/pager";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { dateText, duration } from "@/lib/format";
import { href } from "@/lib/tiles";
import { myWords } from "@/lib/words";

type SP = { tab?: string; kind?: string; page?: string };
const TABS = ["trending", "newest", "popular", "score"] as const;

export async function generateMetadata(): Promise<Metadata> {
  return { title: myWords((await getSite()).language).newPopular, alternates: { canonical: "/new" } };
}

export default async function NewPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const site = await getSite();
  const t = wordsFor(site.language);
  const m = myWords(site.language);
  const tab = (TABS as readonly string[]).includes(sp.tab ?? "") ? (sp.tab as (typeof TABS)[number]) : "trending";
  const wanted = sp.kind === "MOVIE" || sp.kind === "TV" ? sp.kind : "";
  const kind = tab === "trending" ? wanted : wanted || "MOVIE"; // only trending gives films and series together
  const page = Math.max(1, Math.min(500, Number(sp.page) || 1));
  let result: Page<Title> | null = null;
  try {
    result = await list(site, { kind: kind || undefined, sort: tab, page });
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
  }
  const label: Record<string, string> = { trending: m.trendingNow, newest: m.sortNewest, popular: m.sortPopular, score: m.sortTopRated };
  const pill = (on: boolean) => `inline-flex min-h-11 items-center whitespace-nowrap rounded-full px-4 text-sm font-semibold ${on ? "bg-foreground text-background" : "border border-border text-muted-foreground hover:bg-secondary hover:text-foreground"}`;
  const kinds = [...(tab === "trending" ? [{ v: "", l: m.allKinds }] : []), { v: "MOVIE", l: m.films }, { v: "TV", l: m.series }];
  return (
    <div className="px-[var(--gutter)] pb-8 pt-[calc(var(--hdr)+1.25rem)]">
      <h1 className="text-[clamp(1.6rem,3.5vw,2.4rem)] font-bold">{m.newPopular}</h1>
      <nav aria-label={m.tabs} className="mt-4 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {TABS.map((x) => (
          <Link key={x} href={href("/new", { tab: x === "trending" ? "" : x, kind: wanted })} aria-current={x === tab ? "page" : undefined} className={pill(x === tab)}>{label[x]}</Link>
        ))}
      </nav>
      <nav aria-label={t.filter} className="mt-2 flex gap-2 overflow-x-auto pb-1 [scrollbar-width:none]">
        {kinds.map((k) => (
          <Link key={k.v} href={href("/new", { tab: tab === "trending" ? "" : tab, kind: k.v })} aria-current={k.v === kind ? "page" : undefined}
            className={`${pill(k.v === kind)} !min-h-9`}>{k.l}</Link>
        ))}
      </nav>
      {!result && <CatalogDownNote language={site.language} />}
      {result && !result.items.length && <p role="status" className="mt-10 text-center">{t.nothing}</p>}
      {result && !!result.items.length && (
        <ol className="mx-auto mt-6 flex max-w-5xl flex-col divide-y divide-border">
          {result.items.map((item) => (
            <li key={item.id} className="flex flex-col gap-3 py-5 md:flex-row md:gap-5">
              <Link href={`/title/${item.id}`} prefetch={false} aria-label={item.name} tabIndex={-1} className="kit-on-media relative block aspect-video shrink-0 overflow-hidden rounded-[calc(var(--kit-radius)*0.5)] bg-[var(--kit-surface-2)] md:w-[22rem]">
                {item.banner || item.cover ? <img src={item.banner || item.cover} alt="" width={640} height={360} loading="lazy" decoding="async" className="size-full object-cover" /> : null}
              </Link>
              <div className="min-w-0 flex-1">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="min-w-0 text-lg font-bold md:text-xl">
                    <Link href={`/title/${item.id}`} prefetch={false} className="hover:underline [overflow-wrap:anywhere]" dir="auto">{item.name}</Link>
                  </h2>
                  <span className="flex shrink-0 items-center gap-2">
                    <Link href={`/title/${item.id}/watch`} prefetch={false} aria-label={`${m.play}: ${item.name}`} title={m.play}
                      className="grid size-9 place-items-center rounded-full bg-foreground text-background hover:opacity-85"><Play className="size-4 fill-current" aria-hidden="true" /></Link>
                    <ListButton id={item.id} name={item.name} poster={item.cover || item.banner} />
                  </span>
                </div>
                <p className="mt-1 flex flex-wrap gap-x-3 text-sm text-muted-foreground">
                  {item.date && <span>{dateText(item.date, site.language)}</span>}
                  <span>{item.kind === "TV" ? m.kindSeries : m.kindFilm}</span>
                  {item.minutes ? <span>{duration(item.minutes, site.language)}</span> : null}
                  {!!item.score && <span className="font-semibold text-foreground"><span className="sr-only">{t.rating} </span>{item.score}%</span>}
                </p>
                {item.text && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-muted-foreground" dir="auto">{item.text}</p>}
                {!!item.genres.length && <p className="mt-2 text-xs text-muted-foreground">{item.genres.slice(0, 3).join(" • ")}</p>}
              </div>
            </li>
          ))}
        </ol>
      )}
      {result && <Pager language={site.language} page={result.page} hasNext={result.hasNext} to={(p) => href("/new", { tab: tab === "trending" ? "" : tab, kind: wanted, page: p > 1 ? p : "" })} />}
    </div>
  );
}
