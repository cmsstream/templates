"use client";
// The frame of all pages: a centered box with a wide logo band, a sticky tab menu, the page, the footer.
// The mechanisms are the same as in every template: SiteProvider, AgeGate, ads, click ads, page scripts.
import { Search } from "lucide-react";
import { usePathname } from "next/navigation";
import { SiteProvider } from "@/components/site-context";
import { SearchBox } from "@/components/ui";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { mainIsDark } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const path = usePathname() ?? "/";
  const is = (...starts: string[]) => starts.some((s) => path === s || path.startsWith(`${s}/`));
  const tabs = [
    { href: "/", label: t.home, on: path === "/" },
    { href: "/series", label: w.seriesList, on: is("/series") },
    { href: "/genres", label: t.genres, on: is("/genres", "/genre") },
    { href: "/years", label: w.years, on: is("/years", "/year") },
    { href: "/me", label: t.account, on: is("/me") },
  ];
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <div className="cb-page">
        <a className="cb-skip" href="#main">{w.skipToContent}</a>
        <header className="cb-masthead">
          <a className="cb-logo" href="/" aria-label={site.name}>
            {site.logo_url ? <img src={site.logo_url} alt={site.name} height={56} /> : <span className="cb-logo-text" dir="auto">{site.name}</span>}
          </a>
          {site.description && <p className="cb-tagline" dir="auto">{site.description}</p>}
          <div className="cb-mobile-search"><SearchBox label={t.search} placeholder={t.searchFor} /></div>
        </header>
        <nav className="cb-tabs" aria-label={w.mainMenu}>
          <ul>
            {tabs.map((tab) => (
              <li key={tab.href}><a href={tab.href} aria-current={tab.on ? "page" : undefined} dir="auto">{tab.label}</a></li>
            ))}
          </ul>
          <div className="cb-tab-tools">
            <a className="cb-tab-tool" href="/search" aria-label={t.search} title={t.search}><Search size={18} aria-hidden="true" /></a>
            <LanguageMenu t={t} />
            <ModeToggle t={t} mainIsDark={mainIsDark(site)} />
          </div>
        </nav>
        <AdPlace label={t.ad} ads={site.ads} place="header" />
        <main id="main" tabIndex={-1} className="flex-1">{children}</main>
        <AdPlace label={t.ad} ads={site.ads} place="footer" />
        <footer className="cb-footer">
          <nav aria-label={t.contact}>
            <ul>
              <li><a href="/legal">{t.legal}</a></li>
              <li><a href="/report">{t.report}</a></li>
              <li><a href="/search">{t.search}</a></li>
            </ul>
          </nav>
          <SocialLinks site={site} className="justify-center" />
          <p>© {new Date().getFullYear()} {site.name} · <span className="cb-badge">{w.adultBadge}</span></p>
        </footer>
      </div>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
