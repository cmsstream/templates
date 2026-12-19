// The frame of all pages: header (3 levels), the ad places, the footer. It runs on the server so that the header can show
// pictures from the catalog; every call is cached by the catalog and is caught alone (a missing part never breaks a page).
import Link from "next/link";
import { Header } from "./header";
import { emptyNav, type NavData } from "./nav-data";
import { SiteLogo } from "./site-logo";
import { SiteProvider } from "@/components/site-context";
import { channels, facets, list, performers } from "@/catalog";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { mainIsDark } from "@/kit/seo";
import { spread } from "@/lib/format";
import { textFor } from "@/lib/words";

async function navData(site: Site): Promise<NavData> {
  const [fac, ch, pf, vids] = await Promise.all([
    facets(site).catch(() => null), channels().catch(() => null), performers().catch(() => null), list(site).catch(() => null),
  ]);
  const tags = spread(fac?.tags ?? [], 60).map((tag) => ({ id: tag.id, name: tag.name }));
  return {
    ...emptyNav,
    chips: tags,
    panelTags: spread(fac?.tags ?? [], 12).map((tag) => ({ id: tag.id, name: tag.name })),
    channels: (ch?.items ?? []).slice(0, 8),
    performers: (pf?.items ?? []).slice(0, 8),
    videos: (vids?.items ?? []).slice(0, 4).map((v) => ({ id: v.id, name: v.name, cover: v.cover, minutes: v.minutes, channel: v.maker?.name ?? "" })),
    sorts: fac?.sorts ?? [],
  };
}

export async function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = textFor(site.language);
  const nav = await navData(site);
  const link = "inline-flex min-h-8 items-center hover:text-foreground hover:underline";
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a href="#main" className="fixed start-2 top-2 z-[60] inline-flex min-h-11 -translate-y-[300%] items-center rounded-[var(--r)] bg-primary px-4 text-primary-foreground focus:translate-y-0">{t.skipToContent}</a>
      <Header nav={nav} dark={mainIsDark(site)} />
      <AdPlace label={t.ad} ads={site.ads} place="header" />
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1800px] px-3 pb-10 pt-4 focus:outline-none sm:px-4 lg:px-5">{children}</main>
      <AdPlace label={t.ad} ads={site.ads} place="footer" />
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-4 px-3 py-6 sm:px-4 lg:flex-row lg:items-center lg:justify-between lg:px-5">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            <Link href="/" aria-label={site.name} className="inline-flex min-h-8 items-center"><SiteLogo site={site} className="!text-base" /></Link>
            <span className="rounded-[var(--r)] border border-border px-2 py-1 text-xs font-bold">{t.adultsOnly}</span>
          </div>
          <nav aria-label={t.legal} className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-muted-foreground">
            <Link href="/categories" className={link}>{t.categories}</Link>
            <Link href="/channels" className={link}>{t.channels}</Link>
            <Link href="/performers" className={link}>{t.performers}</Link>
            <Link href="/me" className={link}>{t.account}</Link>
            <Link href="/legal" className={link}>{t.legal}</Link>
            <Link href="/report" className={link}>{t.report}</Link>
            {site.contact && <a href={`mailto:${site.contact}`} className={link}>{t.contact}</a>}
          </nav>
        </div>
      </footer>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
