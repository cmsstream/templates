import { publishers, type Publisher } from "@/catalog";
import { Pic } from "@/components/cf/pic";
import type { Site } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { DirectoryView, loadDirectory, type DirectoryData, type DirParams } from "./directory";

/** One publisher of the list, or null (unknown). */
export const findPublisher = async (id: string) => (await publishers().catch(() => null))?.find((p) => p.id === id) ?? null;

/** The publisher and the series of the directory. null: the publisher is unknown (notFound). */
export async function loadPublisher(site: Site, id: string, params: DirParams) {
  const found = await findPublisher(id);
  if (!found) return null;
  return { found, directory: await loadDirectory(site, params, found.id) };
}
export type PublisherData = { found: Publisher; directory: DirectoryData };

export function PublisherView({ site, params, data }: { site: Site; params: DirParams; data: PublisherData }) {
  const w = myWords(site.language);
  const { found, directory } = data;
  return (
    <div className="cf-stack">
      <header className="cf-pagehead cf-pubhead">
        {found.image && <span className="cf-panel cf-pubhead-pic"><Pic src={found.image} alt="" ratio="1 / 1" width={96} height={96} position="center" className="cf-contain" /></span>}
        <div className="min-w-0">
          <p className="cf-label">{w.publisher}</p>
          <h1 dir="auto">{found.name}</h1>
          {found.text && <p className="cf-bubble" dir="auto">{found.text}</p>}
        </div>
      </header>
      <DirectoryView site={site} base={`/publisher/${found.id}`} params={params} fixedMaker={found.id} data={directory} />
    </div>
  );
}
