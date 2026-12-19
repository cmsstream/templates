import { CatalogDown, facets } from "@/catalog";
import { Down } from "@/components/empty";
import { PageHead } from "@/components/page-head";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";
import { BrowseView, loadBrowse, type BrowseData, type BrowseParams } from "@/views/browse";

export type GenreData = { name: string | null; down: boolean; browse: BrowseData | null };

/** The name of a genre (it depends on the kind: films or series). Throws CatalogDown. */
export async function genreName(site: Site, id: string, kind: string) {
  const f = await facets(site);
  return (kind === "TV" ? f.tvGenres : f.genres).find((g) => g.id === id)?.name ?? null;
}

/** The genre and its titles (the server and the browser use it). */
export async function loadGenre(site: Site, id: string, params: BrowseParams): Promise<GenreData> {
  let name: string | null;
  try {
    name = await genreName(site, id, params.kind ?? "");
  } catch (error) {
    if (!(error instanceof CatalogDown)) throw error;
    return { name: null, down: true, browse: null };
  }
  if (!name) return { name, down: false, browse: null };
  return { name, down: false, browse: await loadBrowse({ site, query: { genres: [id] }, params }) };
}

/** data.name is not null here (null: use notFound()). */
export function GenreView({ site, id, params, data }: { site: Site; id: string; params: BrowseParams; data: GenreData }) {
  if (data.down) return <><PageHead title={myWords(site.language).genreWord} /><Down t={wordsFor(site.language)} href={`/genre/${id}`} /></>;
  return (
    <>
      <PageHead eyebrow={myWords(site.language).genreWord} title={data.name ?? ""} />
      {data.browse && <BrowseView site={site} base={`/genre/${id}`} query={{ genres: [id] }} params={params} data={data.browse} />}
    </>
  );
}
