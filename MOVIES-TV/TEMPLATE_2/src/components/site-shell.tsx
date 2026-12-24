"use client";
// The frame of all pages: a quiet magazine masthead, wide margins, thin rules. Every mechanism of the kit stays.
import Link from "@/components/link";
import { SiteProvider } from "@/components/site-context";
import { SiteHeader } from "@/components/site-header";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import { mainIsDark } from "@/kit/seo";
import { wordsFor } from "@/kit/text";

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <SiteHeader site={site} dark={mainIsDark(site)} />
      <AdPlace label={t.ad} ads={site.ads} place="header" className="kit-ads mag-ads" />
      <main className="mag-main">{children}</main>
      <AdPlace label={t.ad} ads={site.ads} place="footer" className="kit-ads mag-ads" />
      <footer className="mag-footer">
        <span className="mag-brand" dir="auto">{site.name}</span>
        <nav aria-label={t.legal} className="mag-footer-links">
          <Link href="/legal" className="mag-link">{t.legal}</Link>
          <Link href="/report" className="mag-link">{t.report}</Link>
          <a href={`mailto:${site.contact}`} className="mag-link">{t.contact}</a>
        </nav>
        <SocialLinks site={site} />
        <span className="mag-small-caps">{t.dataFrom} TMDB, OMDb</span>
      </footer>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
