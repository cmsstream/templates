// /channel/[id] and /performer/[id]: the same page for two kinds.
import { channel, performer } from "@/catalog";
import { EntityHead } from "@/components/entity-head";
import { EntityVideos, loadEntityVideos, type EntityVideosData } from "@/components/entity-videos";
import { Unavailable } from "@/components/states";
import type { Site } from "@/kit/cms";
import type { SP } from "@/lib/params";
import { textFor } from "@/lib/words";

type Kind = "channel" | "performer";
type Found = NonNullable<Awaited<ReturnType<typeof channel>>>;
/** down: the catalog does not answer. null (no data): the page does not exist, use notFound(). */
export type EntityData = { id: string; down: true } | { id: string; down?: false; found: Found; videos: EntityVideosData };

export async function loadEntity(kind: Kind, site: Site, id: string, sp: SP): Promise<EntityData | null> {
  let found;
  try {
    found = await (kind === "channel" ? channel(id) : performer(id));
  } catch {
    return { id, down: true };
  }
  if (!found) return null;
  return { id, found, videos: await loadEntityVideos(site, kind === "channel" ? { maker: id } : { person: id }, sp) };
}

export function EntityView({ kind, site, sp, data }: { kind: Kind; site: Site; sp: SP; data: EntityData }) {
  const t = textFor(site.language);
  const { id } = data;
  if (data.down) return <Unavailable t={t} retry={`/${kind}/${id}`} heading={kind === "channel" ? t.channels : t.performers} />;
  const { found, videos } = data;
  return (
    <>
      <EntityHead name={found.name} image={found.image} text={found.text} square={kind === "performer"} />
      <EntityVideos site={site} base={`/${kind}/${id}`} sp={sp} data={videos} />
    </>
  );
}
