"use client";
// The frame of all pages (navbar, ads, footer, providers), shared by the two builds (ADR-002):
// app/layout.server.tsx gives it the settings from the server, app/layout.static.tsx from the browser.
import NavBar from "@/components/navbar";
import Footer from "@/components/footer";
import QueryProvider from "@/providers/query-provider";
import { ThemeProvider } from "@/components/theme-provider";
import { Toaster } from "@/components/ui/sonner";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { InstallNotice } from "@/kit/install-button";
import { mainIsDark } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { SiteProvider } from "@/components/site-context";

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  return (
    <>
      <ThemeProvider attribute="class" defaultTheme={site.dark ? "dark" : "light"} forcedTheme="dark" disableTransitionOnChange>
        <QueryProvider>
          <SiteProvider site={site}>
            {site.age_group === "18" && <AgeGate t={t} />}
            <NavBar name={site.name} logo={site.logo_url || site.icon_url} listLabel={t.account} mainIsDark={mainIsDark(site)} />
            <AdPlace label={t.ad} ads={site.ads} place="header" className="kit-ads pt-24 px-4" />
            {children}
            <AdPlace label={t.ad} ads={site.ads} place="footer" className="kit-ads px-4" />
            <Footer site={site} t={t} />
            <InstallNotice t={t} logo={site.logo_url || site.icon_url} className="[--kit-install-bottom:4rem] md:[--kit-install-bottom:0rem]" />
          </SiteProvider>
        </QueryProvider>
      </ThemeProvider>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
      <Toaster />
    </>
  );
}
