// The frame of all pages: header (3 levels), the ad places, the footer. The data of the header comes in `nav`: the server
// shell (site-shell.tsx) reads it on the server, the static build (static-site.tsx) in the browser.
import Link from "@/components/link";
import { Header } from "./header";
import type { NavData } from "./nav-data";
import { SiteLogo } from "./site-logo";
import { SiteProvider } from "@/components/site-context";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import { mainIsDark } from "@/kit/seo";
import { textFor } from "@/lib/words";

export function SiteFrame({ site, nav, children }: { site: Site; nav: NavData; children: React.ReactNode }) {
  const t = textFor(site.language);
  const link = "inline-flex min-h-8 items-center hover:text-foreground hover:underline";
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a href="#main" className="fixed start-2 top-2 z-[60] inline-flex min-h-11 -translate-y-[300%] items-center rounded-[var(--r)] bg-primary px-4 text-primary-foreground focus:translate-y-0">{t.skipToContent}</a>
      <Header nav={nav} dark={mainIsDark(site)} />
      {/* Late parts (ads) sit in a stable wrapper: the age gate makes only the children of <body> that exist at once inert. */}
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="header" /></div>
      <main id="main" tabIndex={-1} className="mx-auto w-full max-w-[1800px] px-3 pb-10 pt-4 focus:outline-none sm:px-4 lg:px-5">{children}</main>
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="footer" /></div>
      <footer className="border-t border-border bg-card">
        <div className="mx-auto flex w-full max-w-[1800px] flex-col gap-4 px-3 py-6 sm:px-4 lg:flex-row lg:flex-wrap lg:items-center lg:justify-between lg:px-5">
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
          <SocialLinks site={site} />
        </div>
      </footer>
      <div style={{ display: "contents" }}><ClickAds ads={site.ads} /><PageScripts ads={site.ads} /></div>
    </SiteProvider>
  );
}
