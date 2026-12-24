import Link from "@/components/link";
import { notFound } from "next/navigation";
import { CatalogDown, details, facets as getFacets, pathOf, type Details, type Facets, type Title } from "@/catalog";
import { Chapters } from "@/components/eh/chapters";
import { Cover, KindLabel, Stars } from "@/components/eh/bits";
import { FavButton } from "@/components/eh/fav-button";
import { TagLink } from "@/components/eh/tags";
import { Track } from "@/components/eh/track";
import type { Site } from "@/kit/cms";
import { titleJsonLd } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { shareWords } from "@/kit/share";
import { ShareMenu } from "@/kit/share-menu";
import { authorsOf, countryLabel, formatDate, formatNumber, groupMap, groupTags, href, kindLabel, statusLabel } from "@/lib/gallery";
import { myWords } from "@/lib/words";

/** The title and the facets of the catalog. "down": the catalog does not answer. null: unknown or hidden title. */
export type TitleData = { title: Details; facets: Facets | null } | "down" | null;

export async function loadTitle(site: Site, id: string): Promise<TitleData> {
  let title;
  try {
    title = await details(site, id);
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return "down";
  }
  if (!title) return null;
  return { title, facets: await getFacets(site).catch(() => null) };
}

function Row({ k, children }: { k: string; children: React.ReactNode }) {
  return <tr><th scope="row">{k}</th><td>{children}</td></tr>;
}

/** cp and co: the chapter page and the order, from the address. jsonLd: the server page adds it (the Worker does it in the static build). */
export function TitleView({ site, id, data, cp, co, jsonLd }: {
  site: Site; id: string; data: TitleData; cp?: string; co?: string; jsonLd?: boolean;
}) {
  const t = wordsFor(site.language);
  const m = myWords(site.language);
  if (data === "down") {
    return (
      <div className="eh-index">
        <h1 className="eh-h1">{t.details}</h1>
        <div className="eh-box eh-pad eh-empty" role="status">
          <p>{t.noCatalog}</p>
          <Link href={`/title/${id}`} className="eh-btn" prefetch={false}>{t.retry}</Link>
        </div>
      </div>
    );
  }
  if (!data) notFound();
  const { title, facets } = data;
  const rows = groupTags(title, groupMap(facets), t.genres, m.unknownGroup);
  const authors = authorsOf(title);
  const names = title.otherNames.filter((n) => n !== title.name).slice(0, 4);
  const page = Math.max(1, Number.parseInt(cp ?? "1", 10) || 1);
  const firstUnit = title.units[0];
  const factRows = title.facts.map((f) => ({ key: f.key === "volumes" ? m.volumes : f.key, value: f.value }));
  return (
    <div className="eh-index">
      {jsonLd && <script type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: titleJsonLd(title.name, title.cover, title.text, `https://${site.host}${pathOf(title)}`) }} />}
      <Track id={title.id} title={title.name} poster={title.cover} path={pathOf(title)} />
      <p className="eh-crumb"><Link href="/" prefetch={false}>‹ {m.backToGallery}</Link></p>
      <article className="eh-box eh-detail">
        <div className="eh-d-cover">
          <Cover src={title.cover} alt={title.name} width={250} height={375} lazy={false} color={title.color} />
          {firstUnit && (
            <Link className="eh-btn eh-btn-main" prefetch={false} data-ad-click="episode" href={`/title/${title.id}/${encodeURIComponent(firstUnit.id)}`}>
              {m.chapterWord} {firstUnit.number}
            </Link>
          )}
        </div>
        <div className="eh-d-main">
          <h1 className="eh-d-title" title={title.name} dir="auto">{title.name}</h1>
          {names.length > 0 && <p className="eh-d-native" dir="auto"><span>{m.otherNames}:</span> {names.join(" · ")}</p>}
          {rows.length === 0 ? <p className="eh-muted">{m.noTags}</p> : (
            <table className="eh-kv eh-tagtable" aria-label={m.tagGroups}>
              <tbody>
                {rows.map(([group, tags]) => (
                  <tr key={group}><th scope="row">{group}</th><td>{tags.map((tag) => <TagLink key={tag.kind + tag.name} tag={tag} />)}</td></tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="eh-d-facts">
          <table className="eh-kv" aria-label={m.facts}>
            <tbody>
              {title.date && <Row k={m.posted}>{formatDate(title.date, site.language)}</Row>}
              {title.kind && <Row k={m.colType}><KindLabel kind={title.kind} t={m} /> <span className="sr-only">{kindLabel(m, title.kind)}</span></Row>}
              {title.country && <Row k={m.country}>{countryLabel(m, title.country)}</Row>}
              {title.status && <Row k={t.status}>{statusLabel(m, title.status)}</Row>}
              {authors.length > 0 && <Row k={m.colAuthor}>{authors.map((a) => a.name).join(", ")}</Row>}
              {title.maker && <Row k={t.studios}>{title.maker.name}</Row>}
              {title.count !== null && <Row k={m.chapters}>{formatNumber(title.count, site.language)}</Row>}
              {title.score !== null && <Row k={t.scoreWord}><Stars score={title.score} label={t.scoreWord} /> <span>{title.score} / 100</span></Row>}
              {title.popularity !== null && <Row k={t.users}>{formatNumber(title.popularity, site.language)}</Row>}
              {factRows.map((f) => <Row key={f.key} k={f.key}>{f.value}</Row>)}
              <Row k={t.favorites}><FavButton id={title.id} title={title.name} poster={title.cover} /></Row>
              <Row k={t.share}><ShareMenu t={shareWords(t)} title={title.name} className="eh-btn" /></Row>
              <tr><td colSpan={2}>
                <Link className="eh-linkish" prefetch={false} href={`/report?title=${encodeURIComponent(title.catalogId)}&catalog=${encodeURIComponent(title.catalog)}`}>
                  {m.reportTitle}
                </Link>
              </td></tr>
            </tbody>
          </table>
        </div>
      </article>
      {title.text && (
        <section className="eh-box eh-pad" aria-labelledby="desc-h">
          <h2 id="desc-h" className="eh-h2" dir="auto">{t.description}</h2>
          <p className="eh-desc" dir="auto">{title.text}</p>
        </section>
      )}
      <Chapters id={title.id} units={title.units} page={page} newestFirst={co === "desc"} m={m} language={site.language} />
      <div className="eh-two">
        <RelatedList heading={m.related} items={title.related} m={m} t={t} />
        <RelatedList heading={t.recommended} items={title.recommended} m={m} t={t} />
      </div>
      <p className="eh-crumb"><Link href={href("/", {})} prefetch={false}>‹ {m.backToGallery}</Link></p>
    </div>
  );
}

function RelatedList({ heading, items, m, t }: {
  heading: string; items: Title[]; m: ReturnType<typeof myWords>; t: ReturnType<typeof wordsFor>;
}) {
  if (!items.length) return null;
  return (
    <section className="eh-box eh-mini" aria-label={heading}>
      <h2 dir="auto">{heading}</h2>
      <ol>
        {items.slice(0, 10).map((item) => (
          <li key={item.id}>
            <KindLabel kind={item.kind} t={m} />
            <Link href={pathOf(item)} prefetch={false} title={item.name} dir="auto">{item.name}</Link>
            <Stars score={item.score} label={t.scoreWord} />
          </li>
        ))}
      </ol>
    </section>
  );
}
