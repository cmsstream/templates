import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BookOpen, Flag } from "lucide-react";
import { CatalogDown, details, pathOf } from "@/catalog";
import { toCard } from "@/components/card-data";
import { Cover, PublisherMark } from "@/components/cover";
import { Down } from "@/components/down";
import { ExpandText } from "@/components/expand-text";
import { HistoryMark } from "@/components/history-mark";
import { IssueList } from "@/components/issue-list";
import { SaveButton } from "@/components/save-button";
import { ShelfRow } from "@/components/shelf-row";
import { TitleCard } from "@/components/title-card";
import { AdPlace } from "@/kit/ads";
import { getSite } from "@/kit/cms";
import { titleJsonLd, titleMetadata } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { dateText, issuesText } from "@/lib/format";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  if (!title) return { robots: { index: false } };
  return { ...titleMetadata(title.name, title.text, title.cover), alternates: { canonical: pathOf(title) } };
}

export default async function TitlePage({ params }: Props) {
  const site = await getSite();
  const { id } = await params;
  const t = wordsFor(site.language), w = myWords(site.language);
  let title;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return <><h1 className="sr-only">{t.untitled}</h1><Down message={t.noCatalog} retry={t.retry} href={`/title/${id}`} /></>;
  }
  if (!title) notFound();

  const first = title.units[0];
  const seen = new Set<string>();
  const creators = title.people.filter((p) => p.role !== "character" && !seen.has(p.id) && seen.add(p.id));
  const characters = title.people.filter((p) => p.role === "character");
  const facts: { k: string; v: React.ReactNode }[] = [
    ...(title.maker ? [{ k: w.publisher, v: <Link href={`/publisher/${title.maker.id}`} className="inline-flex min-h-8 items-center gap-1.5 font-semibold hover:underline"><PublisherMark name={title.maker.name} />{title.maker.name}</Link> }] : []),
    ...(title.year ? [{ k: w.firstYear, v: String(title.year) }] : []),
    ...(title.count ? [{ k: w.issues, v: issuesText(w, site.language, title.count) }] : []),
    ...(title.date ? [{ k: w.lastUpdated, v: dateText(site.language, title.date) }] : []),
  ];
  const avatar = (p: { id: string; name: string; image: string; role: string }) => (
    <li key={p.id} className="w-24 shrink-0 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center overflow-hidden rounded-full border border-border bg-secondary text-lg font-bold">
        {p.image ? (
          // eslint-disable-next-line @next/next/no-img-element -- remote catalog pictures
          <img src={p.image} alt="" width={64} height={64} loading="lazy" className="h-full w-full object-cover" />
        ) : p.name.trim()[0]?.toUpperCase()}
      </span>
      <span className="mt-1 line-clamp-2 text-xs font-semibold" title={p.name} dir="auto">{p.name}</span>
      <span className="block truncate text-[0.7rem] capitalize text-muted-foreground">{p.role}</span>
    </li>
  );
  return (
    <>
      <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />
      <HistoryMark id={title.id} title={title.name} poster={title.cover} path={pathOf(title)} />
      <div className="grid grid-cols-1 gap-x-8 gap-y-5 lg:grid-cols-[17rem_minmax(0,1fr)] lg:grid-rows-[auto_1fr] xl:grid-cols-[19rem_minmax(0,1fr)]">
        {/* Phone: the name first, then the cover. Computer: the cover column stands beside both. */}
        <header className="min-w-0 lg:col-start-2 lg:row-start-1">
          <h1 className="text-3xl font-extrabold leading-tight md:text-5xl" dir="auto">{title.name}</h1>
          {title.otherNames.length > 0 && <p className="mt-1 truncate text-sm text-muted-foreground" title={title.otherNames.join(", ")}>{title.otherNames.join(" · ")}</p>}
          {title.maker && (
            <p className="mt-3 flex items-center gap-2 text-sm font-semibold">
              <PublisherMark name={title.maker.name} />
              <Link href={`/publisher/${title.maker.id}`} className="hover:underline" dir="auto">{title.maker.name}</Link>
            </p>
          )}
        </header>
        <aside className="lg:sticky lg:top-36 lg:col-start-1 lg:row-span-2 lg:row-start-1 lg:self-start">
          <div className="mx-auto w-48 sm:w-56 lg:w-full">
            <div className="gc-cover !rounded-2xl" style={{ boxShadow: "var(--gc-soft)" }}><Cover src={title.cover} name={title.name} priority sizes="304px" /></div>
          </div>
          <div className="mt-4 flex flex-col gap-2">
            {first && (
              <Link href={`/title/${title.id}/${first.id}`} className="kit-button !min-h-12 !rounded-full gap-2" data-ad-click="episode">
                <BookOpen size={18} aria-hidden="true" />{w.readFirst}
              </Link>
            )}
            <SaveButton id={title.id} name={title.name} cover={title.cover} />
          </div>
          {facts.length > 0 && (
            <dl className="gc-panel mt-4 divide-y divide-border text-sm">
              {facts.map((f) => (
                <div key={f.k} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <dt className="text-muted-foreground">{f.k}</dt><dd className="min-w-0 text-end">{f.v}</dd>
                </div>
              ))}
            </dl>
          )}
          <Link href={`/report?title=${title.catalogId}&catalog=${title.catalog}`} className="mt-3 inline-flex min-h-9 items-center gap-1.5 px-2 text-sm text-muted-foreground hover:underline">
            <Flag size={14} aria-hidden="true" />{t.report}
          </Link>
        </aside>

        <div className="min-w-0 lg:col-start-2">
          <div className="mt-4 max-w-3xl"><ExpandText text={title.text} /></div>

          <section aria-labelledby="issues" className="mt-8">
            <h2 id="issues" className="mb-3 text-xl font-extrabold md:text-2xl">{w.issues}</h2>
            <IssueList titleId={title.id} units={title.units.map((u) => ({ id: u.id, number: u.number, name: u.name, date: u.date, image: u.image }))} />
          </section>

          {creators.length > 0 && (
            <section aria-labelledby="creators" className="mt-8">
              <h2 id="creators" className="mb-3 text-xl font-extrabold md:text-2xl">{w.creators}</h2>
              <ul className="gc-scroll-x gap-3 pb-2 [contain:paint]">{creators.map(avatar)}</ul>
            </section>
          )}
          {characters.length > 0 && (
            <section aria-labelledby="chars" className="mt-6">
              <h2 id="chars" className="mb-3 text-xl font-extrabold md:text-2xl">{t.characters}</h2>
              <ul className="gc-scroll-x gap-3 pb-2 [contain:paint]">{characters.map(avatar)}</ul>
            </section>
          )}
        </div>
      </div>
      {title.recommended.length > 0 && (
        <section aria-labelledby="similar" className="mt-12">
          <h2 id="similar" className="mb-2 text-xl font-extrabold md:text-2xl">{w.similar}</h2>
          <ShelfRow label={w.similar}>{title.recommended.map((r) => <TitleCard key={r.id} title={toCard(r)} />)}</ShelfRow>
        </section>
      )}
      <AdPlace label={t.ad} ads={site.ads} place="page" />
    </>
  );
}
