// The frame of all pages: slim header, tag block, left drawer / sidebar, footer. The catalog data of the frame (tags,
// channels, performers) is asked by loadShell(): the server build asks it in components/site-shell.tsx, the static build
// in the browser (components/static-site.tsx). Every mechanism of the kit stays.
import { Suspense } from "react";
import { User } from "lucide-react";
import { channels as askChannels, facets as askFacets, performers as askPerformers, type Channel, type Facets } from "@/catalog";
import { SiteProvider } from "@/components/site-context";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import { mainIsDark } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";
import { MenuControl } from "@/components/menu-control";
import { SearchBox } from "@/components/search-box";
import { SideNav } from "@/components/side-nav";
import { TagStrip } from "@/components/tag-strip";

const none = async () => null;

export type ShellData = { facets: Facets | null; channels: Channel[]; performers: Channel[]; pending?: boolean };
/** The frame before the catalog has answered: no tags and no names yet. */
export const EMPTY_SHELL: ShellData = { facets: null, channels: [], performers: [] };
/** The same, while the catalog has not answered yet (static build): the place of the tag strip is kept free. */
export const PENDING_SHELL: ShellData = { ...EMPTY_SHELL, pending: true };

export async function loadShell(site: Site): Promise<ShellData> {
  const [facets, channels, performers] = await Promise.all([
    askFacets(site).catch(none), askChannels("", 1, "").catch(none), askPerformers("", 1, "").catch(none),
  ]);
  return { facets, channels: channels?.items ?? [], performers: performers?.items ?? [] };
}

export function ShellView({ site, data, children }: { site: Site; data: ShellData; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const { facets, channels, performers } = data;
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
      {/* A stable element around the part that can come later: the age gate makes only the direct children of <body> that
          exist when it opens inert, so nothing may be added to <body> after that. */}
      <div style={{ display: "contents" }}>
        {strip.length > 0 ? (
          <TagStrip more={w.more} less={w.less}>
            {strip.map((tag) => <li key={tag.id}><a href={`/search?tag=${tag.id}`} dir="auto">{tag.name}</a></li>)}
            <li><a className="xv-alltags" href="/tags">{w.allTags} »</a></li>
          </TagStrip>
        ) : data.pending ? <div className="xv-tagstrip xv-tagstrip-wait" aria-hidden="true" /> : null}
      </div>
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="header" /></div>
      <div className="xv-frame">
        <SideNav t={t} w={w} facets={facets} channels={channels} performers={performers} dark={mainIsDark(site)} />
        <main id="main" className="xv-main">{children}</main>
      </div>
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="footer" /></div>
      <footer className="xv-foot">
        <p>{w.adultsOnly} · {site.name}</p>
        <nav aria-label={t.legal}>
          <a href="/legal">{t.legal}</a><a href="/report">{t.report}</a>
          {site.contact && <a href={`mailto:${site.contact}`}>{t.contact}</a>}
        </nav>
        <SocialLinks site={site} />
      </footer>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
