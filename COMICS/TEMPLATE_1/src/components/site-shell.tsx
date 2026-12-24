"use client";
// The frame of all pages: a black utility strip, a main bar with the centered logo, and the sticky mega menu row.
import { Search, User } from "lucide-react";
import Link from "@/components/link";
import { MegaNav, MenuDrawer } from "@/components/mega-nav";
import { SiteProvider } from "@/components/site-context";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { mainIsDark } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

function Logo({ site }: { site: Site }) {
  return (
    <Link href="/" className="cx-logo" aria-label={`${site.name}: ${wordsFor(site.language).home}`}>
      {site.logo_url ? <img src={site.logo_url} alt={site.name} height={44} /> : <span><i dir="auto">{site.name}</i></span>}
    </Link>
  );
}

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a href="#main" className="cx-skip">{w.skipToContent}</a>
      <header>
        <div className="cx-top">
          <div className="cx-wrap">
            <span className="hidden sm:inline">{w.tagline}</span>
            <span className="flex flex-wrap ms-auto">
              <Link href="/me" className="cx-top-me">{t.account}</Link>
              <Link href="/report">{t.report}</Link>
              <Link href="/legal">{t.legal}</Link>
            </span>
          </div>
        </div>
        <div className="cx-bar">
          <div className="cx-wrap">
            <div className="flex items-center">
              <MenuDrawer />
              <form action="/search" role="search" className="cx-search cx-desktop-only w-full">
                <input type="search" name="q" placeholder={t.searchPlaceholder} aria-label={t.searchFor} autoComplete="off" enterKeyHint="search" />
                <button type="submit" aria-label={t.search}><Search size={20} aria-hidden="true" /></button>
              </form>
            </div>
            <Logo site={site} />
            <div className="flex items-center justify-end gap-1">
              <Link href="/search" className="cx-iconbtn cx-mobile-only" aria-label={t.search}><Search size={22} aria-hidden="true" /></Link>
              <Link href="/me" className="cx-iconbtn cx-sm-up" aria-label={t.account} title={t.account}><User size={22} aria-hidden="true" /></Link>
              <LanguageMenu t={t} className="cx-iconbtn" />
              <ModeToggle t={t} mainIsDark={mainIsDark(site)} className="cx-iconbtn" />
            </div>
          </div>
        </div>
      </header>
      <div className="cx-nav"><MegaNav /></div>
      <AdPlace label={t.ad} ads={site.ads} place="header" />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <AdPlace label={t.ad} ads={site.ads} place="footer" />
      <footer className="cx-footer cx-dark">
        <div className="cx-wrap">
          <div className="cx-cols">
            <div>
              <Logo site={site} />
              <p className="cx-muted mt-3 max-w-xs text-sm">{site.description || w.tagline}</p>
              <SocialLinks site={site} className="mt-3" />
            </div>
            <nav aria-label={w.browse}>
              <h2 className="cx-display">{w.browse}</h2>
              <ul>
                <li><Link href="/comics">{w.newComics}</Link></li>
                <li><Link href="/series">{w.series}</Link></li>
                <li><Link href="/characters">{t.characters}</Link></li>
                <li><Link href="/publishers">{w.publishers}</Link></li>
              </ul>
            </nav>
            <nav aria-label={site.name}>
              <h2 className="cx-display" dir="auto">{site.name}</h2>
              <ul>
                <li><Link href="/me">{t.account}</Link></li>
                <li><Link href="/report">{t.report}</Link></li>
                <li><Link href="/legal">{t.legal}</Link></li>
                <li><a href={`mailto:${site.contact}`}>{t.contact}</a></li>
              </ul>
            </nav>
          </div>
          <p className="cx-muted mt-8 mb-0 text-xs">© {new Date().getFullYear()} {site.name} · {w.catalogNote}</p>
        </div>
      </footer>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
