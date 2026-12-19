import { facets, list, channels, performers } from "@/catalog";
import { CategoryTile, ChannelCard, PerformerCard } from "@/components/cards";
import { ScrollRow } from "@/components/scroll-row";
import { SectionHead } from "@/components/section";
import { Unavailable } from "@/components/states";
import { VideoGrid } from "@/components/video-card";
import type { Site } from "@/kit/cms";
import { spread } from "@/lib/format";
import { textFor } from "@/lib/words";

/** The data of the home page: the server build asks it on the server, the static build in the browser. */
export async function loadHome(site: Site) {
  const [newest, added, longest, channelList, performerList, fac] = await Promise.all([
    list(site).catch(() => null),
    list(site, { sort: "added" }).catch(() => null),
    list(site, { sort: "longest" }).catch(() => null),
    channels().catch(() => null),
    performers().catch(() => null),
    facets(site).catch(() => null),
  ]);
  return { newest, added, longest, channelList, performerList, fac };
}
export type HomeData = Awaited<ReturnType<typeof loadHome>>;

export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const t = textFor(site.language);
  const lang = site.language;
  const { newest, added, longest, channelList, performerList, fac } = data;
  const nothing = !newest && !added && !longest && !channelList && !performerList && !fac;
  const tiles = spread(fac?.tags ?? [], 18);

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-7">
      <h1 className="sr-only" dir="auto">{site.name}</h1>
      {nothing && <Unavailable t={t} retry="/" />}
      {newest && newest.items.length > 0 && (
        <section>
          <SectionHead title={t.newestVideos} more={t.viewMore} href="/videos?sort=newest" />
          <VideoGrid items={newest.items.slice(0, 15)} t={t} lang={lang} eagerFirst={5} wide />
        </section>
      )}
      {added && added.items.length > 0 && (
        <section>
          <SectionHead title={t.addedVideos} more={t.viewMore} href="/videos?sort=added" />
          <VideoGrid items={added.items.slice(0, 10)} t={t} lang={lang} wide />
        </section>
      )}
      {tiles.length > 0 && (
        <section>
          <SectionHead title={t.categories} more={t.allCategories} href="/categories" />
          <ScrollRow listClass="gap-2.5">
            {tiles.map((tag) => <li key={tag.id} className="w-44 shrink-0 snap-start sm:w-52"><CategoryTile tag={tag} /></li>)}
          </ScrollRow>
        </section>
      )}
      {longest && longest.items.length > 0 && (
        <section>
          <SectionHead title={t.longVideos} more={t.viewMore} href="/videos?sort=longest" />
          <VideoGrid items={longest.items.slice(0, 10)} t={t} lang={lang} wide />
        </section>
      )}
      {performerList && performerList.items.length > 0 && (
        <section>
          <SectionHead title={t.performers} more={t.allPerformers} href="/performers" />
          <ScrollRow listClass="gap-3">
            {performerList.items.slice(0, 24).map((p) => <li key={p.id} className="w-28 shrink-0 snap-start sm:w-36"><PerformerCard performer={p} /></li>)}
          </ScrollRow>
        </section>
      )}
      {channelList && channelList.items.length > 0 && (
        <section>
          <SectionHead title={t.channels} more={t.allChannels} href="/channels" />
          <ScrollRow listClass="gap-3">
            {channelList.items.slice(0, 24).map((c) => <li key={c.id} className="w-40 shrink-0 snap-start sm:w-48"><ChannelCard channel={c} /></li>)}
          </ScrollRow>
        </section>
      )}
    </div>
  );
}
