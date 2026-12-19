import { list } from "@/catalog";
import { Pager } from "@/components/pager";
import { DownNote, EmptyNote } from "@/components/states";
import { VideoGrid } from "@/components/video-grid";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countText } from "@/lib/format";
import { readState } from "@/lib/search-state";
import { myWords } from "@/lib/words";

export type Raw = Record<string, string | string[] | undefined>;

export async function loadHome(site: Site, raw: Raw) {
  const { page } = readState(raw);
  return list(site, { sort: "newest", page, perPage: 24 }).catch(() => null);
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;

/** One continuous grid of the newest videos, with numbered pages at the top and at the bottom. */
export function HomeView({ site, data: found }: { site: Site; data: HomeData }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  const href = (n: number) => (n > 1 ? `/?page=${n}` : "/");
  const pager = found && <Pager page={found.page} hasNext={found.hasNext} total={found.total} href={href} w={w} language={site.language} />;
  return (
    <>
      <div className="xv-bar">
        <h1 className="xv-h1">{site.name}<small>{w.sortNewest}{found?.total ? ` · ${countText(found.total, site.language)} ${w.videos}` : ""}</small></h1>
        {pager}
      </div>
      {!found ? <DownNote t={t} href="/" /> : found.items.length === 0 ? <EmptyNote t={t} w={w} /> : (
        <>
          <VideoGrid items={found.items} w={w} language={site.language} />
          <div className="xv-pager-foot">{pager}</div>
        </>
      )}
    </>
  );
}
