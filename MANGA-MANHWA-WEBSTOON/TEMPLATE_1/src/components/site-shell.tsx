"use client";
// The frame of all pages: a clean header with tabs as the main navigation, and a quiet footer.
import Link from "@/components/link";
import { usePathname, useSearchParams } from "next/navigation";
import { List, Search } from "lucide-react";
import { SiteProvider } from "@/components/site-context";
import { SearchBox } from "@/components/search-box";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { mainIsDark } from "@/kit/seo";
import { wordsFor } from "@/kit/text";
import { myWords } from "@/lib/words";

const icon = "inline-grid size-11 place-items-center rounded-full text-foreground hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[var(--brand)]";

function Tabs({ site }: { site: Site }) {
  const w = myWords(site.language);
  const path = usePathname();
  const popular = useSearchParams().get("sort") === "popular";
  const tabs = [
    { href: "/daily", label: w.discover, on: path.startsWith("/daily") },
    { href: "/genres", label: w.genreTabs, on: path.startsWith("/genres") },
    { href: "/search?sort=popular", label: wordsFor(site.language).popular, on: path.startsWith("/search") && popular },
  ];
  return (
    <nav aria-label={w.mainNav} className="-mb-px flex gap-1 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      {tabs.map((tab) => (
        <Link key={tab.href} href={tab.href} aria-current={tab.on ? "page" : undefined}
          className={`relative flex h-12 shrink-0 items-center px-3 text-[0.95rem] font-extrabold tracking-wide focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[var(--brand)] sm:px-5 ${tab.on ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
          {tab.label}
          <span aria-hidden="true" className={`absolute inset-x-3 bottom-0 h-[3px] rounded-t-full sm:inset-x-5 ${tab.on ? "bg-foreground" : "bg-transparent"}`} />
        </Link>
      ))}
    </nav>
  );
}

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const dark = mainIsDark(site);
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:start-2 focus:top-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground">
        {w.skipContent}
      </a>
      <header id="top" data-site-header className="border-b border-border bg-background">
        <div className="mx-auto flex h-16 w-full max-w-[1200px] items-center gap-3 px-4 sm:px-6">
          <Link href="/" className="flex min-w-0 shrink-0 items-center text-xl font-black tracking-tight focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--brand)]">
            {site.logo_url ? <img src={site.logo_url} alt={site.name} height={32} className="h-8 w-auto max-w-[10rem] object-contain" /> : <span className="truncate" dir="auto">{site.name}</span>}
          </Link>
          <div className="ms-auto flex items-center gap-1">
            <form action="/search" role="search" className="hidden md:block">
              <SearchBox className="w-72" />
            </form>
            <Link href="/search" aria-label={t.search} title={t.search} className={`${icon} md:hidden`}><Search size={22} aria-hidden="true" /></Link>
            <Link href="/me" aria-label={t.account} title={t.account} className={icon}><List size={22} aria-hidden="true" /></Link>
            <LanguageMenu t={t} className={`${icon} border-0 bg-transparent`} />
            <ModeToggle t={t} mainIsDark={dark} className={`${icon} border-0 bg-transparent`} />
          </div>
        </div>
        <div className="mx-auto w-full max-w-[1200px] px-1 sm:px-3"><Tabs site={site} /></div>
      </header>
      <AdPlace label={t.ad} ads={site.ads} place="header" />
      <main id="main" className="min-h-[60vh]">{children}</main>
      <AdPlace label={t.ad} ads={site.ads} place="footer" />
      <footer className="mt-16 border-t border-border bg-secondary/50">
        <div className="mx-auto flex w-full max-w-[1200px] flex-wrap items-center gap-x-6 gap-y-3 px-4 py-8 text-sm sm:px-6">
          <span className="text-base font-black" dir="auto">{site.name}</span>
          <nav aria-label={t.legal} className="flex flex-wrap gap-x-5 gap-y-1">
            <Link href="/me" className="inline-flex min-h-8 items-center hover:underline">{t.account}</Link>
            <Link href="/legal" className="inline-flex min-h-8 items-center hover:underline">{t.legal}</Link>
            <Link href="/report" className="inline-flex min-h-8 items-center hover:underline">{t.report}</Link>
          </nav>
          <SocialLinks site={site} />
          <a href="#top" className="ms-auto inline-flex min-h-8 items-center font-bold hover:underline">↑ {t.home}</a>
        </div>
      </footer>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
