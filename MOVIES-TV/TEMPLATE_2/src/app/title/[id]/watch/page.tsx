import type { Metadata } from "next";
import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, pathOf, season } from "@/catalog";
import { Credits } from "@/components/credits";
import { Down } from "@/components/empty";
import { FavButton } from "@/components/fav-button";
import { Still } from "@/components/still";
import { Track } from "@/components/track";
import { WatchStage } from "@/components/watch-stage";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { line, minutesText } from "@/lib/format";
import { myWords } from "@/lib/words";

type Props = { params: Promise<{ id: string }>; searchParams: Promise<{ season?: string; episode?: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const title = await details(await getSite(), (await params).id).catch(() => null);
  return title ? { title: `${title.name} · ${wordsFor((await getSite()).language).watch}`, robots: { index: false } } : { robots: { index: false } };
}

export default async function Watch({ params, searchParams }: Props) {
  const site = await getSite();
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const { id } = await params;
  const sp = await searchParams;
  let title;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return <><h1 className="mag-display mag-d1 mag-page-head" dir="auto">{site.name}</h1><Down t={t} href={`/title/${id}/watch`} /></>;
  }
  if (!title) notFound();

  const tv = title.kind === "TV";
  const base = pathOf(title);
  const current = title.seasons.find((s) => s.number === Number(sp.season))?.number ?? title.seasons[0]?.number;
  const units = tv && current !== undefined && current !== title.seasons[0]?.number
    ? await season(site, title.id, current).catch(() => []) : title.units;
  const at = Math.max(0, units.findIndex((u) => u.number === sp.episode));
  const unit = tv ? units[at] : undefined;
  const link = (u: (typeof units)[number]) => `${base}/watch?season=${u.season ?? current ?? 1}&episode=${u.number}`;
  const prev = tv && at > 0 ? units[at - 1] : undefined;
  const next = tv ? units[at + 1] : undefined;

  return (
    <>
      <Track id={title.id} title={title.name} poster={title.cover} path={unit ? link(unit) : `${base}/watch`} />
      <header className="mag-page-head">
        <p className="mag-small-caps">
          <Link href={base} className="mag-link">{w.backToTitle}</Link>
        </p>
        <h1 className="mag-display mag-d2" dir="auto">{title.name}</h1>
        {unit && <p className="mag-small-caps">{line([`${t.season} ${unit.season ?? current}`, `${t.episode} ${unit.number}`, unit.name])}</p>}
      </header>
      <div className="mag-watch">
        <div style={{ minWidth: 0 }}>
          <WatchStage sources={[]} poster={title.banner || title.cover} t={t} w={w} />
          <div className="mag-controls">
            {prev && <Link href={link(prev)} className="mag-link"><ArrowLeft size={14} aria-hidden="true" className="rtl:rotate-180" /> {t.previousShort}</Link>}
            {next && <Link href={link(next)} className="mag-link">{t.nextShort} <ArrowRight size={14} aria-hidden="true" className="rtl:rotate-180" /></Link>}
            <span style={{ marginInlineStart: "auto", display: "flex", gap: "1.5rem", flexWrap: "wrap" }}>
              <FavButton id={title.id} title={title.name} poster={title.cover} />
              <Link href={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${title.catalog}`} className="mag-link mag-small-caps">{t.report}</Link>
            </span>
          </div>
          {unit?.text && <p className="mag-body" style={{ marginTop: "1.25rem" }} dir="auto">{unit.text}</p>}
          {tv && (
            <section style={{ marginTop: "2.5rem" }} aria-labelledby="eps">
              <h2 id="eps" className="mag-display mag-d3">{t.episodes}</h2>
              {title.seasons.length > 1 && (
                <nav aria-label={w.seasonsWord} className="mag-seasons" style={{ marginTop: "0.75rem" }}>
                  {title.seasons.map((s) => (
                    <Link key={s.number} href={`${base}/watch?season=${s.number}`} className="mag-tab" aria-current={s.number === current ? "true" : undefined}>{t.season} {s.number}</Link>
                  ))}
                </nav>
              )}
              <table className="mag-table">
                <tbody>
                  {units.map((u, i) => (
                    <tr key={u.id}>
                      <td className="mag-num mag-muted">{u.number}</td>
                      <td><Link href={link(u)} aria-current={i === at ? "true" : undefined} title={u.name}>{u.name || `${t.episode} ${u.number}`}</Link></td>
                      <td className="mag-num mag-muted">{minutesText(u.minutes, w)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </div>
        <aside aria-label={t.details} style={{ minWidth: 0 }}>
          <Still title={title} ratio="16/9" sizes="25vw" />
          <Credits title={title} genreIds={{}} t={t} w={w} language={site.language} />
          {title.recommended.length > 0 && (
            <>
              <h2 className="mag-small-caps" style={{ marginTop: "2rem" }}>{t.alsoWatch}</h2>
              <ul style={{ listStyle: "none", padding: 0, margin: "0.5rem 0 0" }}>
                {title.recommended.slice(0, 4).map((r) => (
                  <li key={r.id} style={{ borderBottom: "var(--kit-border-width,1px) solid var(--kit-border)" }}>
                    <Link href={pathOf(r)} className="mag-link" style={{ minHeight: "2.75rem", textDecoration: "none" }} title={r.name} dir="auto">{r.name}</Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </aside>
      </div>
    </>
  );
}
