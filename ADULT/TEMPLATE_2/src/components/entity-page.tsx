import type { Channel } from "@/catalog";
import { channels as askChannels, facets as askFacets, list, type Facets } from "@/catalog";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countText } from "@/lib/format";
import { hrefOf, readState, toQuery } from "@/lib/search-state";
import { myWords } from "@/lib/words";
import { FilterLine } from "./filter-line";
import { Pager } from "./pager";
import { DownNote, EmptyNote } from "./states";
import { VideoGrid } from "./video-grid";

type Raw = Record<string, string | string[] | undefined>;

/** /channel/[id] and /performer/[id]: one line of header, the filter line and the same grid. */
export async function EntityPage({ kind, entity, raw, base }: { kind: "channel" | "performer"; entity: Channel; raw: Raw; base: string }) {
  const site = await getSite();
  const t = wordsFor(site.language), w = myWords(site.language);
  const facets: Facets | null = await askFacets(site).catch(() => null);
  const state = { ...readState(raw, facets?.sorts), channel: "", performer: "" };
  const found = await list(site, toQuery(state, kind === "channel" ? { maker: entity.id } : { person: entity.id })).catch(() => null);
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
      {facets && <FilterLine base={base} state={state} facets={facets} w={w} t={t} />}
      {!found ? <DownNote t={t} href={hrefOf(base, state)} /> : found.items.length === 0 ? <EmptyNote t={t} w={w} reset={base} /> : (
        <>
          <VideoGrid items={found.items} w={w} language={site.language} />
          <div className="xv-pager-foot">{pager}</div>
        </>
      )}
    </>
  );
}
