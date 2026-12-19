// The frame of all pages: slim header, tag block, left drawer / sidebar, footer. Server component: the catalog data of the
// frame (tags, channels, performers) is asked here and kept in memory by the catalog client. Every mechanism of the kit stays.
import { Suspense } from "react";
import { User } from "lucide-react";
import { channels as askChannels, facets as askFacets, performers as askPerformers, type Channel } from "@/catalog";
import { SiteProvider } from "@/components/site-context";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { mainIsDark } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";
import { MenuControl } from "./menu-control";
import { SearchBox } from "./search-box";
import { SideNav } from "./side-nav";
import { TagStrip } from "./tag-strip";

const none = async () => null;

export async function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const [facets, channels, performers] = await Promise.all([
    askFacets(site).catch(none), askChannels("", 1, "").catch(none), askPerformers("", 1, "").catch(none),
  ]);
  const list = (page: { items: Channel[] } | null) => page?.items ?? [];
  const strip = (facets?.tags ?? []).slice(0, 48);
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a className="xv-skip" href="#main">{w.skipToContent}</a>
      <header className="xv-head">
        <Suspense fallback={null}><MenuControl label={w.openMenu} close={t.close} /></Suspense>
        <a className="xv-logo" href="/" aria-label={`${site.name} — ${t.home}`}>
          {site.logo_url ? <img src={site.logo_url} alt={site.name} height={28} style={{ height: 28, width: "auto", maxWidth: "9rem" }} /> : <span dir="auto">{site.name}</span>}
        </a>
        <Suspense fallback={<div className="xv-search" />}><SearchBox label={t.search} placeholder={t.searchFor} /></Suspense>
        <a className="xv-icon" href="/me" aria-label={t.account} title={t.account}><User size={20} aria-hidden /></a>
      </header>
      {strip.length > 0 && (
        <TagStrip more={w.more} less={w.less}>
          {strip.map((tag) => <li key={tag.id}><a href={`/search?tag=${tag.id}`} dir="auto">{tag.name}</a></li>)}
          <li><a className="xv-alltags" href="/tags">{w.allTags} »</a></li>
        </TagStrip>
      )}
      <AdPlace label={t.ad} ads={site.ads} place="header" />
      <div className="xv-frame">
        <SideNav t={t} w={w} facets={facets} channels={list(channels)} performers={list(performers)} dark={mainIsDark(site)} />
        <main id="main" className="xv-main">{children}</main>
      </div>
      <AdPlace label={t.ad} ads={site.ads} place="footer" />
      <footer className="xv-foot">
        <p>{w.adultsOnly} · {site.name}</p>
        <nav aria-label={t.legal}>
          <a href="/legal">{t.legal}</a><a href="/report">{t.report}</a>
          {site.contact && <a href={`mailto:${site.contact}`}>{t.contact}</a>}
        </nav>
      </footer>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
