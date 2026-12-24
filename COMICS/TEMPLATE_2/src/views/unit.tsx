import Link from "@/components/link";
import { ChevronLeft, Flag } from "lucide-react";
import { CatalogDown, details, issue, type Details, type Issue } from "@/catalog";
import { Down } from "@/components/down";
import { HistoryMark } from "@/components/history-mark";
import { Reader } from "@/components/reader";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { shareWords } from "@/kit/share";
import { ShareMenu } from "@/kit/share-menu";
import { dateText } from "@/lib/format";
import { myWords } from "@/lib/words";

/** A series and one of its issues. null: unknown (notFound). "down": the catalog does not answer. */
export async function loadUnit(site: Site, id: string, unit: string) {
  let title: Details | null;
  let more: Issue | null = null;
  try {
    [title, more] = await Promise.all([details(site, id), issue(unit).catch(() => null)]);
  } catch (error) {
    if (error instanceof CatalogDown) return "down" as const;
    throw error;
  }
  if (!title) return null;
  if (!title.units.some((u) => u.id === unit) && !more) return null;
  return { title, more };
}
export type UnitData = Exclude<Awaited<ReturnType<typeof loadUnit>>, null>;

export function UnitView({ site, id, unit, data }: { site: Site; id: string; unit: string; data: UnitData }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  if (data === "down") return <><h1 className="sr-only">{t.untitled}</h1><Down message={t.noCatalog} retry={t.retry} href={`/title/${id}/${unit}`} /></>;
  const { title, more } = data;
  const at = title.units.findIndex((u) => u.id === unit);
  const row = at >= 0 ? title.units[at] : more!;
  const prev = at > 0 ? `/title/${id}/${title.units[at - 1].id}` : null;
  const next = at >= 0 && at < title.units.length - 1 ? `/title/${id}/${title.units[at + 1].id}` : null;
  const heading = `${title.name} #${row.number}`;
  const facts = (more?.facts ?? []).map((f) => ({ k: f.key === "pages" ? w.factPages : f.key === "price" ? w.factPrice : f.key === "rating" ? w.factRating : f.key, v: f.value }));
  const credits = more?.people.filter((p) => p.role !== "character") ?? [];
  const cast = more?.people.filter((p) => p.role === "character") ?? [];
  const cover = more?.image || row.image || title.cover;

  return (
    <>
      <HistoryMark id={title.id} title={heading} poster={title.cover} path={`/title/${id}/${unit}`} unit={unit} />
      <nav className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <Link href={`/title/${id}`} className="inline-flex min-h-11 items-center gap-1 rounded-full pe-3 text-sm font-semibold hover:underline">
          <ChevronLeft size={18} className="rtl:rotate-180" aria-hidden="true" /><span className="truncate" title={title.name} dir="auto">{title.name}</span>
        </Link>
        <span className="flex flex-wrap items-center gap-2">
          <ShareMenu t={shareWords(t)} title={heading} className="inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm font-semibold hover:bg-secondary" />
          <Link href={`/report?title=${title.catalogId}&catalog=${title.catalog}`} className="inline-flex min-h-9 items-center gap-1.5 px-2 text-sm text-muted-foreground hover:underline">
            <Flag size={14} aria-hidden="true" />{t.report}
          </Link>
        </span>
      </nav>
      <h1 className="mb-4 text-2xl font-extrabold md:text-3xl" dir="auto">{heading}{row.name ? <span className="block text-base font-semibold text-muted-foreground" dir="auto">{row.name}</span> : null}</h1>
      <Reader pages={[]} titleId={id} current={unit} prev={prev} next={next} cover={cover} label={heading}
        issues={title.units.map((u) => ({ id: u.id, number: u.number, name: u.name }))}>
        <div className="flex flex-col gap-5">
          <div className="flex gap-4">
            {cover && (
              // eslint-disable-next-line @next/next/no-img-element -- remote catalog pictures
              <img src={cover} alt="" width={96} height={144} className="h-36 w-24 shrink-0 rounded-xl object-cover" />
            )}
            <div className="min-w-0">
              <p className="font-extrabold" dir="auto">{heading}</p>
              {row.date && <p className="mt-1 text-sm text-muted-foreground">{dateText(site.language, row.date)}</p>}
            </div>
          </div>
          {row.text && <p className="text-sm leading-relaxed text-muted-foreground" dir="auto">{row.text}</p>}
          {facts.length > 0 && (
            <dl className="divide-y divide-border rounded-2xl border border-border text-sm">
              {facts.map((f) => <div key={f.k} className="flex justify-between gap-3 px-4 py-2"><dt className="text-muted-foreground">{f.k}</dt><dd>{f.v}</dd></div>)}
            </dl>
          )}
          {credits.length > 0 && (
            <section><h3 className="mb-2 font-extrabold">{w.credits}</h3>
              <ul className="flex flex-col gap-1 text-sm">{credits.map((p) => <li key={`${p.id}${p.role}`} className="flex justify-between gap-3"><span className="truncate font-semibold" dir="auto">{p.name}</span><span className="capitalize text-muted-foreground">{p.role}</span></li>)}</ul>
            </section>
          )}
          {cast.length > 0 && (
            <section><h3 className="mb-2 font-extrabold">{t.characters}</h3>
              <ul className="flex flex-wrap gap-1.5">{cast.map((p) => <li key={p.id} className="rounded-full bg-secondary px-3 py-1 text-sm" dir="auto">{p.name}</li>)}</ul>
            </section>
          )}
          {more && more.arcs.length > 0 && (
            <section><h3 className="mb-2 font-extrabold">{w.storyArcs}</h3>
              <ul className="flex flex-wrap gap-1.5">{more.arcs.map((a) => <li key={a.id} className="rounded-full border border-border px-3 py-1 text-sm" dir="auto">{a.name}</li>)}</ul>
            </section>
          )}
        </div>
      </Reader>
    </>
  );
}
