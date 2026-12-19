import { channel as askChannel, SORTS, list, performer as askPerformer, type Channel, type Facets } from "@/catalog";
import { FilterLine } from "@/components/filter-line";
import { Pager } from "@/components/pager";
import { DownNote, EmptyNote } from "@/components/states";
import { VideoGrid } from "@/components/video-grid";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countText } from "@/lib/format";
import { hrefOf, readState, toQuery } from "@/lib/search-state";
import { myWords } from "@/lib/words";
import type { Kind } from "./directory";
import type { Raw } from "./home";

/** The catalog can only sort the videos of one channel or performer: no other filter. */
const ENTITY_FACETS: Facets = { sorts: SORTS, genres: [], tags: [], kinds: [], statuses: [], countries: [], supports: ["sort"] };

/** One channel or performer, with the videos of it. null: the catalog says there is no such one (notFound()). */
export async function loadEntity(site: Site, kind: Kind, id: string, raw: Raw) {
  const found = await (kind === "channel" ? askChannel : askPerformer)(id).catch(() => undefined);
  if (found === null) return null;
  const entity: Channel = found ?? { id, name: id, image: "", text: "" };
  const base = `/${kind}/${found ? found.id : id}`;
  const facets = ENTITY_FACETS;
  const state = { ...readState(raw, facets.sorts), channel: "", performer: "" };
  const items = await list(site, toQuery(state, kind === "channel" ? { maker: entity.id } : { person: entity.id })).catch(() => null);
  return { kind, entity, base, facets, state, found: items };
}
export type EntityData = NonNullable<Awaited<ReturnType<typeof loadEntity>>>;

/** /channel/[id] and /performer/[id]: one line of header, the filter line and the same grid. */
export function EntityView({ site, data }: { site: Site; data: EntityData }) {
  const { kind, entity, base, facets, state, found } = data;
  const t = wordsFor(site.language), w = myWords(site.language);
  const href = (n: number) => hrefOf(base, { ...state, page: n });
  const pager = found && <Pager page={found.page} hasNext={found.hasNext} total={found.total} href={href} w={w} language={site.language} />;
  return (
    <>
      <div className="xv-entity">
        {entity.image && <img src={entity.image} alt="" width={40} height={40} />}
        <h1 className="xv-h1">
          {entity.name}
          <small>{kind === "channel" ? w.channel : w.performer}{found?.total ? ` · ${countText(found.total, site.language)} ${w.videos}` : ""}</small>
        </h1>
        <span style={{ marginInlineStart: "auto" }}>{pager}</span>
      </div>
      {entity.text && <p className="xv-entity-text" style={{ margin: "0 0 0.4rem", color: "var(--kit-muted)", maxWidth: "70ch", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }} dir="auto">{entity.text}</p>}
      <FilterLine base={base} state={state} facets={facets} w={w} t={t} />
      {!found ? <DownNote t={t} href={hrefOf(base, state)} /> : found.items.length === 0 ? <EmptyNote t={t} w={w} reset={base} /> : (
        <>
          <VideoGrid items={found.items} w={w} language={site.language} />
          <div className="xv-pager-foot">{pager}</div>
        </>
      )}
    </>
  );
}
