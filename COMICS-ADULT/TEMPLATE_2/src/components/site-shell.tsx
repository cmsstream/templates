"use client";
// The frame of all pages. The left drawer and the content area are in app/(app)/layout.tsx (they read the catalog on the server);
// this file keeps the mechanisms: settings, age check, ads in the header and the footer, click ads and page scripts.
import { SiteProvider } from "@/components/site-context";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="header" className="kit-ads lb-ads" /></div>
      {children}
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="footer" className="kit-ads lb-ads" /></div>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
