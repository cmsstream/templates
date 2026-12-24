"use client";
// The frame of all pages: a sticky bar with a wide pill search, a row of rounded chips, and a soft footer.
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { Heart } from "lucide-react";
import { SearchBar } from "@/components/search-bar";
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
    <Link href="/" className="flex min-h-11 shrink-0 items-center gap-2 rounded-full pe-2 font-extrabold" aria-label={site.name}>
      {site.logo_url ? (
        // eslint-disable-next-line @next/next/no-img-element -- logo from the CMS
        <img src={site.logo_url} alt={site.name} height={32} className="h-8 w-auto max-w-[9rem] object-contain" />
      ) : (
        <>
          <span className="grid h-9 w-9 place-items-center rounded-full bg-primary text-primary-foreground" aria-hidden="true">{site.name.trim()[0]?.toUpperCase()}</span>
          <span className="max-w-[10rem] truncate text-lg" dir="auto">{site.name}</span>
        </>
      )}
    </Link>
  );
}

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const path = usePathname();
  const chips = [
    { href: "/browse?sort=newest", label: w.chipNew, on: false },
    { href: "/browse?sort=az", label: w.chipAz, on: false },
    { href: "/publishers", label: w.chipPublishers, on: path.startsWith("/publisher") },
    { href: "/browse?sort=updated", label: w.chipUpdated, on: false },
  ];
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a href="#content" className="sr-only focus:not-sr-only focus:fixed focus:start-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">{w.skipToContent}</a>
      <header className="gc-bar">
        <div className="mx-auto flex max-w-[88rem] flex-wrap items-center gap-x-3 gap-y-2 px-4 pb-2 pt-2 md:px-6">
          <div className="order-1"><Logo site={site} /></div>
          <div className="order-3 flex w-full min-w-0 md:order-2 md:w-auto md:flex-1 md:justify-center"><div className="flex w-full max-w-3xl"><SearchBar /></div></div>
          <div className="order-2 ms-auto flex items-center gap-2 md:order-3 md:ms-0">
            <Link href="/me" className="gc-icon-btn" aria-label={t.account} title={t.account}><Heart size={20} aria-hidden="true" /></Link>
            <LanguageMenu t={t} className="gc-icon-btn" />
            <ModeToggle t={t} mainIsDark={mainIsDark(site)} className="gc-icon-btn" />
          </div>
          <nav aria-label={w.mainMenu} className="gc-scroll-x order-4 -mx-4 w-[calc(100%+2rem)] gap-2 px-4 pb-1 md:mx-0 md:w-full md:px-0">
            {chips.map((c) => <Link key={c.href} href={c.href} className="gc-chip" aria-current={c.on ? "page" : undefined}>{c.label}</Link>)}
          </nav>
        </div>
      </header>
      <AdPlace label={t.ad} ads={site.ads} place="header" />
      <main id="content" className="gc-main mx-auto w-full max-w-[88rem] px-4 pb-16 pt-5 md:px-6">{children}</main>
      <AdPlace label={t.ad} ads={site.ads} place="footer" />
      <footer className="mt-8 border-t border-border bg-card">
        <div className="mx-auto flex max-w-[88rem] flex-wrap items-center justify-between gap-x-8 gap-y-4 px-4 py-8 md:px-6">
          <div className="min-w-0">
            <p className="font-extrabold" dir="auto">{site.name}</p>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">{w.footerNote}</p>
            <SocialLinks site={site} className="mt-2" />
          </div>
          <nav aria-label={site.name} className="flex flex-wrap gap-2 text-sm">
            <Link href="/publishers" className="gc-chip">{w.publishers}</Link>
            <Link href="/me" className="gc-chip">{t.account}</Link>
            <Link href="/report" className="gc-chip">{t.report}</Link>
            <Link href="/legal" className="gc-chip">{t.legal}</Link>
          </nav>
        </div>
      </footer>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
