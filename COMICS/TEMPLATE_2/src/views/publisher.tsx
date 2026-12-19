import { list, publishers } from "@/catalog";
import { PublisherMark } from "@/components/cover";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { fill, myWords } from "@/lib/words";
import { BrowseView, loadBrowse, type BrowseParams } from "@/views/browse";

/** The name, logo and text of one publisher. null: unknown (notFound). */
export async function loadProfile(site: Site, id: string) {
  if (!/^\d{1,9}$/.test(id)) return null;
  const [houses, first] = await Promise.all([publishers(1).catch(() => []), list(site, { maker: id, perPage: 1 }).catch(() => null)]);
  const known = houses.find((p) => p.id === id);
  const name = known?.name ?? first?.items[0]?.maker?.name ?? "";
  if (!name) return first === null ? { name: "", image: "", text: "" } : null; // catalog down: keep the frame
  return { name, image: known?.image ?? "", text: known?.text ?? "" };
}

/** The profile, then the series of the publisher. null: unknown publisher. */
export async function loadPublisher(site: Site, id: string, params: BrowseParams) {
  const profile = await loadProfile(site, id);
  if (!profile) return null;
  return { profile, browse: await loadBrowse(site, params, id) };
}
export type PublisherData = Awaited<ReturnType<typeof loadPublisher>>;

export function PublisherView({ site, id, data }: { site: Site; id: string; data: NonNullable<PublisherData> }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  const { name, image, text } = data.profile;
  return (
    <>
      <header className="gc-panel mb-6 flex flex-wrap items-center gap-5 p-5 md:p-7">
        <span className="grid h-20 w-20 shrink-0 place-items-center overflow-hidden rounded-full border border-border bg-secondary md:h-24 md:w-24"><PublisherMark name={name || "?"} logo={image} big /></span>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">{w.publisher}</p>
          <h1 className="text-2xl font-extrabold md:text-4xl">{name || t.untitled}</h1>
          {text && <p className="mt-2 max-w-3xl text-muted-foreground" dir="auto">{text}</p>}
        </div>
      </header>
      <h2 className="mb-4 text-xl font-extrabold">{fill(w.seriesBy, { name: name || t.untitled })}</h2>
      <BrowseView site={site} path={`/publisher/${id}`} data={data.browse} publisherId={id} />
    </>
  );
}
