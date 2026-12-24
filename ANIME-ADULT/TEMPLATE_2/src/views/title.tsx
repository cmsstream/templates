// The title page: the data (load) and the markup (view), for both builds (ADR-002).
import { Play, Flag } from "lucide-react";
import { details, pathOf } from "@/catalog";
import type { Details } from "@/catalog/types";
import { FavButton } from "@/components/fav-button";
import { Frame } from "@/components/frame";
import { Mini, unitPath } from "@/components/post";
import { Track } from "@/components/track";
import { Crumbs, Fold, genreHref, Notice, Poster } from "@/components/ui";
import type { Site } from "@/kit/cms";
import { shareWords } from "@/kit/share";
import { ShareMenu } from "@/kit/share-menu";
import { ctxOf } from "@/lib/ctx";
import { monthLabel, numberText, scoreText } from "@/lib/format";
import { href } from "@/lib/params";
import type { Ctx } from "@/lib/page";
import { pick } from "@/lib/words";

const SHOWN = 100;
// Earlier stories first, then later ones, then everything else.
const BEFORE = ["PREQUEL", "PARENT"], AFTER = ["SEQUEL"];
const REST = ["SIDE_STORY", "SPIN_OFF", "ALTERNATIVE", "ADAPTATION", "SUMMARY", "COMPILATION", "CONTAINS", "CHARACTER", "SOURCE", "OTHER"];

/** One title. "down": the catalog does not answer. null: unknown or hidden (the page says 404). */
export async function loadTitle(site: Site, id: string): Promise<Details | "down" | null> {
  try {
    return await details(site, id);
  } catch {
    return "down";
  }
}

function Related({ title, c }: { title: Details; c: Ctx }) {
  const rank = (r: string) => (BEFORE.includes(r) ? 0 : AFTER.includes(r) ? 2 : 3 + Math.max(0, REST.indexOf(r)));
  const sorted = [...title.related].sort((a, b) => rank(a.relation) - rank(b.relation));
  const before = sorted.filter((r) => rank(r.relation) === 0), after = sorted.filter((r) => rank(r.relation) > 0);
  const item = (r: Details["related"][number]) => (
    <li key={`${r.id}-${r.relation}`}>
      <a href={pathOf(r)} tabIndex={-1} aria-hidden="true"><Poster title={r} /></a>
      <div className="min-w-0">
        <span className="cb-rel">{pick(c.w.relations, r.relation)}</span>
        <a className="cb-tname" href={pathOf(r)} title={r.name} dir="auto">{r.name}</a>
        <small>{[r.year, r.kind && pick(c.w.kinds, r.kind)].filter(Boolean).join(" · ")}</small>
      </div>
    </li>
  );
  return (
    <ol className="cb-timeline">
      {before.map(item)}
      <li className="cb-here"><span className="cb-here-card" style={{ gridColumn: "1 / -1" }} dir="auto">{title.name}</span></li>
      {after.map(item)}
    </ol>
  );
}

export function TitleView({ site, id, data, all, extra }: {
  site: Site; id: string; data: Details | "down"; all: boolean; extra?: React.ReactNode;
}) {
  const c = ctxOf(site);
  const { t, w, language } = c;
  if (data === "down") return <Frame><Notice text={t.noCatalog} action={{ label: t.retry, href: `/title/${encodeURIComponent(id)}` }} /></Frame>;
  const title = data;
  const path = pathOf(title);
  const released = monthLabel(title.date, language) || (title.year ? String(title.year) : "");
  const others = [...new Set(title.otherNames)].filter((n) => n !== title.name);
  const rows: [string, React.ReactNode][] = [
    [w.otherNames, others.length ? <span dir="auto">{others.slice(0, 4).join(" · ")}</span> : null],
    [w.studio, title.maker?.name],
    [w.released, released],
    [t.status, title.status ? pick(w.statuses, title.status) : null],
    [t.kind, title.kind ? pick(w.kinds, title.kind) : null],
    [t.episodes, title.count ? numberText(title.count, language) : null],
    [w.length, title.minutes ? `${title.minutes} ${w.minutes}` : null],
    [t.scoreWord, title.score != null ? `${scoreText(title.score)} / 10` : null],
    [w.listedBy, title.popularity != null ? `${numberText(title.popularity, language)} ${t.users}` : null],
    ...title.facts.map((f): [string, React.ReactNode] => [f.key, f.value]),
    [t.genres, title.genres.length ? (
      <ul className="cb-chips">{title.genres.map((g) => <li key={g}><a className="cb-chip" href={genreHref(g)}>{g}</a></li>)}</ul>
    ) : null],
    [w.tags, title.tags.length ? (
      <ul className="cb-chips">{title.tags.slice(0, 10).map((g) => <li key={g}><a className="cb-chip" href={href("/search", { tag: [g] })}>{g}</a></li>)}</ul>
    ) : null],
  ];
  const units = all ? title.units : title.units.slice(0, SHOWN);
  return (
    <Frame>
      {extra}
      <Track id={title.id} title={title.name} poster={title.cover} path={path} />
      <Crumbs label={w.breadcrumb} items={[
        { name: t.home, href: "/" }, { name: w.seriesList, href: "/series" },
        ...(title.genres[0] ? [{ name: title.genres[0], href: genreHref(title.genres[0]) }] : []), { name: title.name },
      ]} />
      <h1 className="cb-h1">{title.name} {title.adult && <span className="cb-badge">{w.adultBadge}</span>}</h1>
      <section className="cb-info" aria-label={t.details}>
        <Poster title={title} lazy={false} />
        <div className="cb-actions">
          {title.units.length > 0 && (
            <a className="cb-btn" href={unitPath(title, title.units[0].number)} data-ad-click="episode"><Play size={16} aria-hidden="true" />{t.startWatching}</a>
          )}
          <FavButton id={title.id} title={title.name} poster={title.cover} />
          <ShareMenu t={shareWords(t)} title={title.name} className="cb-btn cb-ghost" />
          <a className="cb-btn cb-ghost" href={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`}>
            <Flag size={16} aria-hidden="true" />{t.report}
          </a>
        </div>
        <table className="cb-info-table">
          <tbody>
            {rows.filter(([, value]) => value).map(([label, value]) => (
              <tr key={label}><th scope="row" dir="auto">{label}</th><td>{value}</td></tr>
            ))}
          </tbody>
        </table>
      </section>
      {title.text && (
        <section aria-labelledby="sum-h">
          <h2 className="cb-h2" id="sum-h">{w.summary}</h2>
          <Fold text={title.text} more={w.readMore} />
        </section>
      )}
      <section id="episodes" aria-labelledby="eps-h" className="scroll-mt-16">
        <h2 className="cb-h2" id="eps-h">{t.episodes}{title.count ? <small>{numberText(title.count, language)}</small> : null}</h2>
        {units.length === 0 ? <p className="cb-lead">{w.noEpisodeList}</p> : (
          <>
            <table className="cb-etable">
              <thead>
                <tr><th scope="col" className="w-0"><span className="sr-only">{t.image}</span></th><th scope="col">{t.episode}</th><th scope="col" className="cb-hide-s">{w.length}</th></tr>
              </thead>
              <tbody>
                {units.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <a className="cb-ethumb" href={unitPath(title, u.number)} data-ad-click="episode" aria-label={`${t.episode} ${u.number}`}>
                        {u.image ? <img src={u.image} alt="" width={160} height={90} loading="lazy" /> : <b>{u.number}</b>}
                      </a>
                    </td>
                    <td><a className="cb-etitle" href={unitPath(title, u.number)} data-ad-click="episode">{t.episode} {u.number}{u.name ? ` · ${u.name}` : ""}</a></td>
                    <td className="cb-num cb-hide-s">{u.minutes ? `${u.minutes} ${w.minutes}` : ""}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!all && title.units.length > SHOWN && (
              <p className="mt-3"><a className="cb-btn cb-ghost" href={`${path}?all=1#episodes`}>{w.showAllEpisodes.replace("{n}", String(title.units.length))}</a></p>
            )}
          </>
        )}
      </section>
      {title.related.length > 0 && (
        <section aria-labelledby="rel-h">
          <h2 className="cb-h2" id="rel-h">{w.relatedSeries}</h2>
          <Related title={title} c={c} />
        </section>
      )}
      {title.recommended.length > 0 && (
        <section aria-labelledby="rec-h">
          <h2 className="cb-h2" id="rec-h">{t.recommended}</h2>
          <ul className="cb-gallery">{title.recommended.slice(0, 12).map((r) => <li key={r.id}><Mini title={r} /></li>)}</ul>
        </section>
      )}
    </Frame>
  );
}
