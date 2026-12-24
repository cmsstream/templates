"use client";
// The frame of all pages: a drawer on the side (a tab bar on phones), a top bar with the page title and the search.
import { Bookmark, ChevronsLeft, ChevronsRight, Compass, Home, Search, Shuffle, Tags } from "lucide-react";
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SearchOverlay } from "@/components/search-overlay";
import { SiteProvider, useSite } from "@/components/site-context";
import { AdPlace, ClickAds, PageScripts } from "@/kit/ads";
import { AgeGate } from "@/kit/age-gate";
import type { Site } from "@/kit/cms";
import { SocialLinks } from "@/kit/social-links";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { mainIsDark } from "@/kit/seo";
import { wordsFor } from "@/kit/text";

const FOLD_KEY = "app:nav-folded";

function Logo({ site, className }: { site: Site; className?: string }) {
  return (
    <Link href="/" className={`flex min-h-11 min-w-0 items-center gap-2 font-extrabold tracking-tight ${className ?? ""}`}>
      {site.logo_url
        ? <img src={site.logo_url} alt={site.name} height={32} className="h-8 w-auto max-w-40 object-contain" />
        : <span className="truncate text-lg" dir="auto">{site.name}</span>}
    </Link>
  );
}

function Frame({ site, children }: { site: Site; children: React.ReactNode }) {
  const { t, w } = useSite();
  const path = usePathname() ?? "/";
  const [folded, setFolded] = useState(false);
  const [searching, setSearching] = useState(false);
  useEffect(() => {
    try { setFolded(localStorage.getItem(FOLD_KEY) === "1"); } catch { /* no storage */ }
  }, []);
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !/^(input|textarea|select)$/i.test(target.tagName) && !target.isContentEditable) {
        e.preventDefault();
        setSearching(true);
      }
    };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, []);
  const fold = () => {
    setFolded(!folded);
    try { localStorage.setItem(FOLD_KEY, folded ? "0" : "1"); } catch { /* no storage */ }
  };

  const items = [
    { href: "/", label: t.home, icon: Home, active: path === "/" },
    { href: "/browse", label: w.browse, icon: Compass, active: path.startsWith("/browse") || path.startsWith("/search") },
    { href: "/tags", label: w.tags, icon: Tags, active: path.startsWith("/tags") },
    { href: "/random", label: w.random, icon: Shuffle, active: false },
    { href: "/me", label: t.account, icon: Bookmark, active: path.startsWith("/me") },
  ];
  const heading =
    path === "/" ? t.home : path.startsWith("/browse") ? w.browse : path.startsWith("/search") ? t.search : path.startsWith("/tags") ? w.tags
    : path.startsWith("/me") ? t.account : path.startsWith("/title") ? t.details : path.startsWith("/report") ? t.report
    : path.startsWith("/legal") ? t.legal : site.name;
  const Fold = folded ? ChevronsRight : ChevronsLeft;

  return (
    <div className="app" data-folded={folded}>
      <a href="#content" className="fixed start-2 top-2 z-50 -translate-y-[200%] rounded-lg bg-primary px-4 py-3 text-primary-foreground focus:translate-y-0">{w.skipToContent}</a>
      <aside className="drawer fixed inset-y-0 start-0 z-30 hidden flex-col gap-2 border-e bg-card p-3 md:flex" aria-label={w.mainMenu}>
        <div className="drawer-logo flex min-h-12 items-center px-2"><Logo site={site} /></div>
        <nav className="flex flex-1 flex-col gap-1">
          {items.map(({ href, label, icon: Icon, active }) => (
            <Link key={href} href={href} prefetch={href === "/random" ? false : undefined} aria-current={active ? "page" : undefined}
              title={folded ? label : undefined}
              className="drawer-link flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground aria-[current=page]:bg-[color-mix(in_srgb,var(--brand)_18%,transparent)] aria-[current=page]:text-foreground">
              <Icon size={20} aria-hidden="true" className="shrink-0" />
              <span className="drawer-label truncate" dir="auto">{label}</span>
            </Link>
          ))}
        </nav>
        <button type="button" onClick={fold} aria-expanded={!folded} title={folded ? w.expand : w.collapse}
          className="drawer-link flex min-h-11 items-center gap-3 rounded-xl px-3 font-semibold text-muted-foreground hover:bg-secondary hover:text-foreground">
          <Fold size={20} aria-hidden="true" className="shrink-0 rtl:rotate-180" />
          <span className="drawer-label truncate">{folded ? w.expand : w.collapse}</span>
        </button>
      </aside>

      <div className="main-col min-w-0 pb-20 md:pb-0">
        <header className="sticky top-0 z-20 flex min-h-14 items-center gap-2 border-b bg-background/90 px-3 backdrop-blur md:px-6">
          <div className="md:hidden"><Logo site={site} /></div>
          <p className="hidden min-w-0 flex-1 truncate text-lg font-bold md:block" dir="auto">{heading}</p>
          <div className="flex-1 md:hidden" />
          <button type="button" onClick={() => setSearching(true)} aria-label={w.openSearch} title={w.openSearch}
            className="grid min-h-11 min-w-11 place-items-center gap-2 rounded-full border hover:bg-secondary md:min-w-56 md:grid-flow-col md:justify-start md:px-4">
            <Search size={20} aria-hidden="true" />
            <span className="hidden text-sm text-muted-foreground md:inline">{w.searchTitles}</span>
          </button>
          <LanguageMenu t={t} />
          <ModeToggle t={t} mainIsDark={mainIsDark(site)} />
          <Link href="/me" aria-label={t.account} title={t.account}
            className="grid size-11 place-items-center rounded-full border hover:bg-secondary"><Bookmark size={20} aria-hidden="true" /></Link>
        </header>
        <AdPlace label={t.ad} ads={site.ads} place="header" />
        <main id="content" className="min-w-0 px-3 py-5 md:px-6 md:py-6">{children}</main>
        <AdPlace label={t.ad} ads={site.ads} place="footer" />
        <footer className="flex flex-wrap items-center gap-x-6 gap-y-1 border-t px-3 py-4 text-sm text-muted-foreground md:px-6">
          <span className="font-semibold text-foreground" dir="auto">{site.name}</span>
          <Link href="/legal" className="inline-flex min-h-11 items-center hover:text-foreground">{t.legal}</Link>
          <Link href="/report" className="inline-flex min-h-11 items-center hover:text-foreground">{t.report}</Link>
          <SocialLinks site={site} />
        </footer>
      </div>

      <nav aria-label={w.mainMenu} className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
        {items.map(({ href, label, icon: Icon, active }) => (
          <Link key={href} href={href} prefetch={href === "/random" ? false : undefined} aria-current={active ? "page" : undefined}
            className="flex min-h-14 min-w-0 flex-col items-center justify-center gap-0.5 px-1 text-[0.68rem] font-semibold text-muted-foreground aria-[current=page]:text-foreground">
            <span className="grid h-7 w-12 place-items-center rounded-full" style={active ? { background: "color-mix(in srgb, var(--brand) 22%, transparent)" } : undefined}>
              <Icon size={20} aria-hidden="true" />
            </span>
            <span className="w-full truncate text-center" dir="auto">{label}</span>
          </Link>
        ))}
      </nav>
      <SearchOverlay open={searching} onClose={() => setSearching(false)} />
    </div>
  );
}

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <Frame site={site}>{children}</Frame>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
