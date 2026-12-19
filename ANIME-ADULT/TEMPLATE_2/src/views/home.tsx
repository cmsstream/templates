// The home page: the data (load) and the markup (view). The server page and the static page (ADR-002) use both.
import { list, type Page, type Title } from "@/catalog";
import { Frame } from "@/components/frame";
import { Mini, PostList } from "@/components/post";
import { Notice, Pager } from "@/components/ui";
import type { Site } from "@/kit/cms";
import { ctxOf } from "@/lib/ctx";
import { href, pageOf, type Params } from "@/lib/params";

const PER_PAGE = 10;

export type HomeData = { page: number; posts: Page<Title> | null; strip: Page<Title> | null };

/** Release posts, newest first, with a strip of recently updated series above them. Each section fails alone. */
export async function loadHome(site: Site, params: Params): Promise<HomeData> {
  const page = pageOf(params);
  const [posts, strip] = await Promise.all([
    list(site, { sort: "newest", page, perPage: PER_PAGE }).catch(() => null),
    page === 1 ? list(site, { sort: "updated", perPage: 6 }).catch(() => null) : Promise.resolve(null),
  ]);
  return { page, posts, strip };
}

export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const c = ctxOf(site);
  const { t, w } = c;
  const { page, posts, strip } = data;
  return (
    <Frame>
      <h1 className="cb-h1">{w.latestReleases}</h1>
      {strip && strip.items.length > 0 && (
        <section aria-labelledby="strip-h">
          <h2 className="cb-h2" id="strip-h">{w.recentlyUpdated}</h2>
          <div className="cb-strip">{strip.items.slice(0, 6).map((title) => <Mini key={title.id} title={title} />)}</div>
        </section>
      )}
      {!posts ? (
        <Notice text={t.noCatalog} action={{ label: t.retry, href: href("/", { page: page > 1 ? page : undefined }) }} />
      ) : posts.items.length === 0 ? (
        <Notice text={t.nothing} />
      ) : (
        <>
          <PostList items={posts.items} c={c} ribbons />
          <Pager page={page} hasNext={posts.hasNext} hrefFor={(n) => href("/", { page: n > 1 ? n : undefined })} previous={w.newer} next={w.older} w={w} />
        </>
      )}
    </Frame>
  );
}
