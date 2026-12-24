"use client";
// The frame of all pages: one thin bar and a quiet footer. The mechanisms (provider, age check, ads, scripts) are the kit ones.
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { HeaderSearch } from "@/components/header-search";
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

const link = "link-quiet inline-flex min-h-11 items-center px-2 text-sm";

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const pathname = usePathname();
  const reading = /^\/title\/[^/]+\/[^/]+/.test(pathname); // the reader has its own two bars
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded focus:bg-card focus:px-3 focus:py-2">{w.skipToContent}</a>
      {!reading && (
        <header className="border-b border-border bg-card">
          <div className="wrap flex flex-wrap items-center gap-x-2 gap-y-1 py-1.5">
            <Link href="/" className="me-1 inline-flex min-h-11 shrink-0 items-center text-base font-extrabold tracking-tight">
              {site.logo_url ? <img src={site.logo_url} alt={site.name} className="h-7 w-auto max-w-40 object-contain" /> : <span className="max-w-40 truncate" dir="auto">{site.name}</span>}
            </Link>
            <nav aria-label={t.menu} className="order-2 ms-auto flex items-center sm:order-3 sm:ms-0">
              <Link href="/random" className={link} prefetch={false}>{w.random}</Link>
              <Link href="/tags" className={link} aria-current={pathname === "/tags" ? "page" : undefined}>{w.tags}</Link>
              <Link href="/me" className={link} aria-current={pathname === "/me" ? "page" : undefined}>{t.account}</Link>
              <LanguageMenu t={t} className="kit-mode !h-10 !w-10" />
              <ModeToggle t={t} mainIsDark={mainIsDark(site)} className="kit-mode !h-10 !w-10" />
            </nav>
            <div className="order-last flex w-full min-w-0 sm:order-2 sm:w-auto sm:flex-1"><HeaderSearch /></div>
          </div>
        </header>
      )}
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="header" /></div>
      <main id="main">{children}</main>
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="footer" /></div>
      {!reading && (
        <footer className="mt-10 border-t border-border py-5 text-sm text-muted-foreground">
          <div className="wrap flex flex-wrap items-center justify-center gap-x-1 gap-y-0">
            <span className="px-2" dir="auto">{site.name}</span>
            <Link href="/info" className={link}>{w.help}</Link>
            <Link href="/legal" className={link}>{t.legal}</Link>
            <Link href="/report" className={link}>{t.report}</Link>
            <SocialLinks site={site} />
          </div>
        </footer>
      )}
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
