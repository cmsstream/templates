import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, pathOf } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { Container, Down, SectionHead } from "@/components/parts";
import { HistoryTracker } from "@/components/history-tracker";
import { ReaderFrame } from "@/components/reader-frame";
import { ReaderStage } from "@/components/reader-stage";
import { ScrollRow } from "@/components/scroll-row";
import { SeriesCard } from "@/components/series-card";
import { sortUnits, unitName, unitPath } from "@/lib/ui";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string; unit: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id, unit } = await params;
  const site = await getSite();
  const title = await details(site, id).catch(() => null);
  const found = title?.units.find((u) => u.id === decodeURIComponent(unit));
  if (!title || !found) return { robots: { index: false } };
  return { title: `${title.name} · ${unitName(myWords(site.language), found)}`, robots: { index: false } };
}

export default async function Reader({ params }: Props) {
  const site = await getSite();
  const { id, unit: raw } = await params;
  const t = wordsFor(site.language), w = myWords(site.language);
  const title = await details(site, id).catch((error) => { if (error instanceof CatalogDown) return "down" as const; throw error; });
  if (title === "down") return <Container className="py-10"><h1 className="sr-only">{t.noCatalog}</h1><Down t={t} retry={`/title/${id}/${raw}`} /></Container>;
  if (!title) notFound();
  const wanted = decodeURIComponent(raw);
  const units = sortUnits(title.units, false);
  const at = units.findIndex((u) => u.id === wanted);
  if (at < 0) notFound();
  const current = units[at], before = units[at - 1], after = units[at + 1];
  const around = units.slice(Math.max(0, at - 12), at + 13);
  return (
    <>
      <HistoryTracker id={title.id} title={title.name} poster={title.cover} unit={current.id} />
      <ReaderFrame titleName={title.name} titleHref={pathOf(title)} number={current.number}
        prev={before ? unitPath(title.id, before) : null} next={after ? unitPath(title.id, after) : null}
        episodes={units.map((u) => ({ href: unitPath(title.id, u), label: unitName(w, u), current: u.id === current.id }))}>
        <h1 className="sr-only">{title.name} · {unitName(w, current)}</h1>
        {/* No source yet: `pages` stays empty until a provider fills it. */}
        <ReaderStage pages={[]} emptyText={w.noPages} reportLabel={t.report} reportTitle={title.catalogId} reportCatalog={title.catalog} />
      </ReaderFrame>

      <Container className="mt-10">
        <div className="mx-auto max-w-[800px]">
        {after ? (
          <Link href={unitPath(title.id, after)} data-ad-click="episode"
            className="flex items-center gap-4 rounded-[var(--kit-radius)] border border-border bg-card p-3 hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[var(--brand)]">
            <span className="block size-20 shrink-0 overflow-hidden rounded-xl bg-secondary">
              {(after.image || title.cover) && <img src={after.image || title.cover} alt="" width={160} height={160} loading="lazy" className="size-full object-cover object-top" />}
            </span>
            <span className="min-w-0 flex-1">
              <span className="block text-xs font-extrabold uppercase tracking-wide text-muted-foreground">{w.upNext}</span>
              <span className="line-clamp-2 text-lg font-black">{unitName(w, after)}</span>
            </span>
            <span className="kit-button !h-11 !rounded-full">{w.nextEpisode}</span>
          </Link>
        ) : (
          <Link href={pathOf(title)} className="kit-button mx-auto !h-12 w-fit !rounded-full">{w.backToSeries}</Link>
        )}
        </div>
      </Container>

      <Container className="mt-10">
        <SectionHead title={w.allEpisodes} />
        <ScrollRow>
          {around.map((u) => (
            <Link key={u.id} href={unitPath(title.id, u)} data-ad-click="episode" aria-current={u.id === current.id ? "page" : undefined} title={unitName(w, u)}
              className={`block w-28 shrink-0 snap-start rounded-xl p-1 focus-visible:outline-2 focus-visible:outline-[var(--brand)] ${u.id === current.id ? "bg-foreground text-background" : "hover:bg-secondary"}`}>
              <span className="block aspect-square overflow-hidden rounded-lg bg-secondary">
                {(u.image || title.cover) && <img src={u.image || title.cover} alt="" width={224} height={224} loading="lazy" className="size-full object-cover object-top" />}
              </span>
              <span className="mt-1 block truncate text-center text-xs font-extrabold">#{u.number}</span>
            </Link>
          ))}
        </ScrollRow>
      </Container>

      {title.recommended.length > 0 && (
        <Container className="mt-12">
          <SectionHead title={t.recommended} />
          <ScrollRow>
            {title.recommended.map((x) => <div key={x.id} className="w-[9.5rem] shrink-0 snap-start sm:w-44"><SeriesCard title={x} /></div>)}
          </ScrollRow>
        </Container>
      )}
    </>
  );
}
