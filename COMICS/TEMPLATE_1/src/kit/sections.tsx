// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// ADR-002: the home sections of the layout styles. The kit renders one simple structure; the arrangement comes only
// from sections.css and <html data-layout="…"> (styles.json). A style change is thus instant, and each layout works
// in each template. A template keeps its own hero; for the layout "standard" it keeps its own home page.
//   <HomeSections sections={[{ key, title, items, kind }]} labels={{ score: t.scoreWord }} />
import type { Layout } from "./styles";

export type KitItem = {
  id: string | number;
  title: string;
  href: string;
  image: string; // poster (2:3)
  banner?: string | null; // wide picture (showcase, magazine lead)
  meta?: (string | number | null | undefined)[]; // for example ["TV", 2024]
  score?: number | null; // 0-100
  text?: string | null; // a short text (editorial, magazine)
};
export type KitSection = { key: string; title: string; items: KitItem[]; kind?: "list" | "ranking" };

/** The layouts that use the kit sections. "standard": the home page of the template. */
export const KIT_LAYOUTS: Layout[] = [
  "streaming", "fullscreen", "gallery", "masonry", "bento", "magazine", "editorial", "dashboard", "compact", "showcase",
];

const plain = (text?: string | null) =>
  (text ?? "").replace(/<br\s*\/?>/gi, " ").replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim();

function Card({ item, rank, scoreLabel }: { item: KitItem; rank?: number; scoreLabel: string }) {
  const meta = (item.meta ?? []).filter((m) => m !== null && m !== undefined && m !== "").join(" · ");
  const text = plain(item.text);
  return (
    <li className="kit-item">
      <a className="kit-tile" href={item.href}>
        <span className="kit-tile-media">
          {/* eslint-disable-next-line @next/next/no-img-element -- plain image: the same in the static build */}
          <img className="kit-tile-image" src={item.image} alt="" loading="lazy" decoding="async" width={460} height={690} />
          {item.banner && (
            /* eslint-disable-next-line @next/next/no-img-element -- see above */
            <img className="kit-tile-banner" src={item.banner} alt="" loading="lazy" decoding="async" width={1280} height={720} />
          )}
          {rank !== undefined && <span className="kit-tile-rank" aria-hidden="true">{rank}</span>}
        </span>
        <span className="kit-tile-body">
          <span className="kit-tile-title">{item.title}</span>
          {meta && <span className="kit-tile-meta">{meta}</span>}
          {text && <span className="kit-tile-text">{text}</span>}
        </span>
        {!!item.score && (
          <span className="kit-tile-score">
            <span aria-hidden="true">★ </span>{item.score}<span className="kit-sr"> % {scoreLabel}</span>
          </span>
        )}
      </a>
    </li>
  );
}

export function HomeSections({ sections, labels }: { sections: KitSection[]; labels: { score: string } }) {
  const shown = sections.filter((s) => s.items.length);
  return (
    <div className="kit-sections">
      {shown.map((section) => (
        <section key={section.key} className="kit-section" data-kind={section.kind ?? "list"} aria-labelledby={`kit-${section.key}`}>
          <h2 className="kit-section-title" id={`kit-${section.key}`}>{section.title}</h2>
          {section.kind === "ranking" ? (
            <ol className="kit-grid">
              {section.items.map((item, i) => <Card key={item.id} item={item} rank={i + 1} scoreLabel={labels.score} />)}
            </ol>
          ) : (
            <ul className="kit-grid">
              {section.items.map((item) => <Card key={item.id} item={item} scoreLabel={labels.score} />)}
            </ul>
          )}
        </section>
      ))}
    </div>
  );
}
