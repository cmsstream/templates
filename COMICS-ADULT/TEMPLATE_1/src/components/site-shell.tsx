"use client";
// The frame of all pages: a hand-made directory header with folder tabs. Every mechanism of the kit stays.
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { BookMarked, Building2, LibraryBig, Newspaper, Search } from "lucide-react";
import { SoftForm } from "@/components/cf/soft-form";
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

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const path = usePathname() ?? "/";
  const tabs = [
    { to: "/directory", label: w.directory, icon: LibraryBig, on: path.startsWith("/directory") || path.startsWith("/search") || path.startsWith("/title") },
    { to: "/issues", label: w.newIssues, icon: Newspaper, on: path.startsWith("/issues") },
    { to: "/publishers", label: w.publishers, icon: Building2, on: path.startsWith("/publisher") },
    { to: "/me", label: w.myList, icon: BookMarked, on: path.startsWith("/me") },
  ];
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a href="#main" className="cf-skip">{w.skipToContent}</a>
      <header className="cf-header">
        <div className="cf-header-top">
          <Link href="/" className="cf-logo cf-panel" aria-label={`${site.name} – ${t.home}`}>
            {site.logo_url
              // eslint-disable-next-line @next/next/no-img-element
              ? <img src={site.logo_url} alt={site.name} height={36} style={{ height: "2.25rem", width: "auto", maxWidth: "12rem" }} />
              : <span dir="auto">{site.name}</span>}
          </Link>
          <SoftForm action="/search" role="search" className="cf-search">
            <label className="sr-only" htmlFor="cf-q">{t.search}</label>
            <input id="cf-q" type="search" name="q" placeholder={t.searchPlaceholder} maxLength={80} autoComplete="off" />
            <button type="submit" aria-label={t.find}><Search size={18} aria-hidden /></button>
          </SoftForm>
          <LanguageMenu t={t} className="kit-mode cf-mode" />
          <ModeToggle t={t} mainIsDark={mainIsDark(site)} className="kit-mode cf-mode" />
        </div>
        <nav aria-label={t.menu} className="cf-tabs">
          {tabs.map(({ to, label, icon: Icon, on }) => (
            <Link key={to} href={to} className="cf-tab" aria-current={on ? "page" : undefined}>
              <Icon size={16} aria-hidden /><span dir="auto">{label}</span>
            </Link>
          ))}
        </nav>
      </header>
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="header" /></div>
      <main id="main" className="cf-main">{children}</main>
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="footer" /></div>
      <footer className="cf-footer">
        <p className="cf-footer-name" dir="auto">{site.name}</p>
        <nav aria-label={t.legal} className="cf-footer-links">
          <Link href="/legal">{t.legal}</Link>
          <Link href="/report">{t.report}</Link>
          <a href={`mailto:${site.contact}`}>{t.contact}</a>
        </nav>
        <SocialLinks site={site} className="justify-center" />
        <p className="cf-muted">{t.localNote}</p>
      </footer>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
