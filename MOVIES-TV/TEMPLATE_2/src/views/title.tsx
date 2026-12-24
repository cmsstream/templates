import Link from "@/components/link";
import { CatalogDown, details, facets, pathOf, season, type Details, type Unit } from "@/catalog";
import { Down } from "@/components/empty";
import { Credits } from "@/components/credits";
import { FavButton } from "@/components/fav-button";
import { Lightbox } from "@/components/lightbox";
import { Still } from "@/components/still";
import { Track } from "@/components/track";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { shareWords } from "@/kit/share";
import { ShareMenu } from "@/kit/share-menu";
import { day, line, minutesText } from "@/lib/format";
import { myWords } from "@/lib/words";

const CREW = ["Director", "Screenplay", "Writer", "Creator"];

export type TitleData = { title: Details; units: Unit[]; current: number | undefined; genreIds: Record<string, string> };
/** A title, or null (unknown), or "down" (the catalog does not answer). */
export type Found = TitleData | null | "down";

/** The title, the episodes of the wanted season and the genre links (the server and the browser use it). */
export async function loadTitle(site: Site, id: string, seasonText?: string | null): Promise<Found> {
  let title;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return "down";
  }
  if (!title) return null;
  const tv = title.kind === "TV";
  const wanted = Number(seasonText);
  const current = title.seasons.find((s) => s.number === wanted)?.number ?? title.seasons[0]?.number;
  const units = tv && current !== undefined && current !== title.seasons[0]?.number
    ? await season(site, title.id, current).catch(() => []) : title.units;
  const filters = await facets(site).catch(() => null);
  const genreIds = Object.fromEntries(((tv ? filters?.tvGenres : filters?.genres) ?? []).map((g) => [g.name, g.id]));
  return { title, units, current, genreIds };
}

/** The catalog does not answer: the frame stays, the visitor can try again. */
export function TitleDown({ site, href }: { site: Site; href: string }) {
  return <><h1 className="mag-display mag-d1 mag-page-head" dir="auto">{site.name}</h1><Down t={wordsFor(site.language)} href={href} /></>;
}

export function TitleView({ data, language }: { data: TitleData; language: string }) {
  const t = wordsFor(language);
  const w = myWords(language);
  const { title, units, current, genreIds } = data;
  const tv = title.kind === "TV";
  const tagline = title.facts.find((f) => f.key === "tagline")?.value ?? "";
  const lead = tagline || title.text.split(/(?<=[.!?])\s/)[0] || "";
  const body = tagline ? title.text : title.text.slice(lead.length).trim();
  const cast = title.people.filter((p) => !CREW.includes(p.role));
  const similar = title.recommended.slice(0, 3);
  const watch = `${pathOf(title)}/watch`;

  return (
    <>
      <Track id={title.id} title={title.name} poster={title.cover} path={pathOf(title)} />
      <Still title={title} eager className="mag-title-still" sizes="100vw" />
      <header className="mag-page-head">
        <p className="mag-small-caps">{line([tv ? t.typeTv : t.typeMovie, title.year])}</p>
        <h1 className="mag-display mag-d1" dir="auto">{title.name}</h1>
        {title.otherNames[0] && <p className="mag-muted mag-d4 mag-display">{title.otherNames[0]}</p>}
      </header>

      <div className="mag-grid12" style={{ paddingTop: "1rem" }}>
        <div className="mag-s8 mag-start5 mag-title-text">
          {lead && <p className="mag-lead">{lead}</p>}
          {body && <p className="mag-body" style={{ marginTop: "1.5rem" }}>{body}</p>}
          <p style={{ marginTop: "2rem", display: "flex", flexWrap: "wrap", gap: "0.75rem 1.5rem", alignItems: "center" }}>
            <Link href={watch} className="mag-submit">{t.watch}</Link>
            {title.trailer && (
              <a href={`https://www.youtube.com/watch?v=${encodeURIComponent(title.trailer)}`} target="_blank" rel="noopener noreferrer" className="mag-link mag-small-caps">{t.watchTrailer}</a>
            )}
          </p>
        </div>
        <aside className="mag-s3 mag-title-credits" aria-label={t.details}>
          <Credits title={title} genreIds={genreIds} t={t} w={w} language={language} />
          <p style={{ marginTop: "1.5rem", display: "flex", flexDirection: "column", gap: "0.35rem", alignItems: "flex-start" }}>
            <FavButton id={title.id} title={title.name} poster={title.cover} />
            <ShareMenu t={shareWords(t)} title={title.name} className="mag-link mag-small-caps" />
            <Link href={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${title.catalog}`} className="mag-link mag-small-caps">{t.report}</Link>
          </p>
        </aside>
      </div>

      {title.pictures.length > 0 && (
        <section className="mag-section" aria-labelledby="stills">
          <div className="mag-section-head"><h2 id="stills" className="mag-display">{w.stills}</h2></div>
          <Lightbox pictures={title.pictures} name={title.name} />
        </section>
      )}

      {cast.length > 0 && (
        <section className="mag-section" aria-labelledby="cast">
          <div className="mag-section-head"><h2 id="cast" className="mag-display">{w.cast}</h2></div>
          <ul className="mag-cast">
            {cast.map((p) => (
              <li key={`${p.id}-${p.role}`}>
                {p.image
                  // eslint-disable-next-line @next/next/no-img-element
                  ? <img src={p.image} alt="" width={40} height={40} loading="lazy" className="mag-avatar" />
                  : <span className="mag-avatar" aria-hidden="true">{p.name.slice(0, 1)}</span>}
                <span style={{ minWidth: 0 }}>
                  <span className="mag-clamp1" style={{ display: "block" }} title={p.name} dir="auto">{p.name}</span>
                  {p.role && <span className="mag-small-caps mag-clamp1" style={{ display: "block" }} title={p.role}>{p.role}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {tv && (
        <section className="mag-section" aria-labelledby="eps">
          <div className="mag-section-head"><h2 id="eps" className="mag-display">{t.episodes}</h2></div>
          {title.seasons.length > 1 && (
            <nav aria-label={w.seasonsWord} className="mag-seasons">
              {title.seasons.map((s) => (
                <Link key={s.number} href={`${pathOf(title)}?season=${s.number}#eps`} className="mag-tab" aria-current={s.number === current ? "true" : undefined}>
                  {t.season} {s.number}
                </Link>
              ))}
            </nav>
          )}
          {units.length === 0 ? <p className="mag-muted">{t.noEpisodes}</p> : (
            <table className="mag-table">
              <thead>
                <tr className="mag-small-caps"><th scope="col">#</th><th scope="col">{w.titleCol}</th><th scope="col" className="mag-hide-sm">{w.dateCol}</th><th scope="col">{w.length}</th></tr>
              </thead>
              <tbody>
                {units.map((u) => (
                  <tr key={u.id}>
                    <td className="mag-num mag-muted">{u.number}</td>
                    <td>
                      <Link href={`${watch}?season=${u.season ?? 1}&episode=${u.number}`} title={u.name}>{u.name || `${t.episode} ${u.number}`}</Link>
                      {u.text && <span className="mag-muted mag-clamp2" style={{ display: "block", fontSize: "0.85rem", maxWidth: "46rem" }} dir="auto">{u.text}</span>}
                    </td>
                    <td className="mag-muted mag-hide-sm">{day(u.date, language)}</td>
                    <td className="mag-num mag-muted">{minutesText(u.minutes, w)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      )}

      {similar.length > 0 && (
        <section className="mag-section" aria-labelledby="also">
          <div className="mag-section-head"><h2 id="also" className="mag-display">{w.youMayAlsoSee}</h2></div>
          <ul className="mag-three" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {similar.map((s) => (
              <li key={s.id}>
                <Link href={pathOf(s)} className="mag-card" title={s.name}>
                  <Still title={s} sizes="(min-width: 768px) 33vw, 100vw" />
                  <span className="mag-caption"><span className="mag-display mag-d2 mag-clamp2" style={{ fontSize: "clamp(1.4rem,2.4vw,2rem)" }} dir="auto">{s.name}</span></span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  );
}
