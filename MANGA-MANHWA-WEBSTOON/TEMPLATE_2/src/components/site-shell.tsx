"use client";
// The frame of all pages: a collapsible left sidebar with grouped links, a thin top bar with the page name and the search field.
// The reader page (/title/<id>/<unit>) has its own full screen frame.
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { BookMarked, Clock, Dices, Home, Menu, PanelLeftClose, PanelLeftOpen, PlusSquare, SearchCode, X } from "lucide-react";
import { QuickSearch } from "@/components/quick-search";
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

const READER = /^\/title\/[^/]+\/[^/]+/;

export function SiteShell({ site, children }: { site: Site; children: React.ReactNode }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const path = usePathname() ?? "/";
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    try { setCollapsed(localStorage.getItem("dex:side") === "1"); } catch { /* no storage */ }
  }, []);
  useEffect(() => setOpen(false), [path]);
  useEffect(() => {
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { setOpen(false); menuButton.current?.focus(); } };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, [open]);

  const toggleCollapsed = () => {
    setCollapsed((c) => {
      try { localStorage.setItem("dex:side", c ? "0" : "1"); } catch { /* no storage */ }
      return !c;
    });
  };

  const groups: { label?: string; links: { href: string; label: string; icon: React.ReactNode; match: (p: string) => boolean }[] }[] = [
    { links: [{ href: "/", label: t.home, icon: <Home size={16} />, match: (p) => p === "/" }] },
    { label: w.library, links: [{ href: "/me", label: w.myLibrary, icon: <BookMarked size={16} />, match: (p) => p === "/me" }] },
    { label: w.titles, links: [
      { href: "/search", label: w.advancedSearch, icon: <SearchCode size={16} />, match: (p) => p.startsWith("/search") },
      { href: "/latest", label: w.recentlyUpdated, icon: <Clock size={16} />, match: (p) => p.startsWith("/latest") },
      { href: "/new", label: w.recentlyAdded, icon: <PlusSquare size={16} />, match: (p) => p.startsWith("/new") },
      { href: "/random", label: w.randomTitle, icon: <Dices size={16} />, match: () => false },
    ] },
  ];
  const pageName = path === "/" ? t.home : path.startsWith("/search") ? w.advancedSearch : path.startsWith("/latest") ? w.recentlyUpdated
    : path.startsWith("/new") ? w.recentlyAdded : path.startsWith("/me") ? w.myLibrary : path.startsWith("/report") ? t.report
    : path.startsWith("/legal") ? t.legal : w.titles;

  const ads = (place: "header" | "footer") => <AdPlace label={t.ad} ads={site.ads} place={place} />;
  const mechanisms = (
    <>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </>
  );

  if (READER.test(path)) {
    return (
      <SiteProvider site={site}>
        {site.age_group === "18" && <AgeGate t={t} />}
        {ads("header")}
        <main id="main">{children}</main>
        {ads("footer")}
        {mechanisms}
      </SiteProvider>
    );
  }

  const logo = site.logo_url
    ? /* eslint-disable-next-line @next/next/no-img-element -- plain image */ <img src={site.logo_url} alt={site.name} height={26} className="h-[26px] w-auto max-w-[9rem] object-contain" />
    : <span className="truncate text-[15px] font-extrabold tracking-tight" dir="auto">{site.name}</span>;

  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a href="#main" className="fixed start-2 top-2 z-50 -translate-y-[300%] rounded bg-primary px-3 py-2 text-primary-foreground focus:translate-y-0">{w.skipToContent}</a>
      <div className="dex-app" data-collapsed={collapsed} data-open={open}>
        {open && <button type="button" aria-label={t.close} className="dex-scrim lg:hidden" onClick={() => { setOpen(false); menuButton.current?.focus(); }} />}
        <aside className="dex-side" id="dex-side" aria-label={t.menu}>
          <div className="flex h-12 flex-none items-center gap-2 px-3">
            <Link href="/" className="dex-label flex min-h-9 min-w-0 flex-1 items-center" aria-label={site.name}>{logo}</Link>
            <button type="button" className="dex-icon-btn hidden lg:inline-grid" onClick={toggleCollapsed}
              aria-label={collapsed ? w.expand : w.collapse} aria-expanded={!collapsed} title={collapsed ? w.expand : w.collapse}>
              {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
            </button>
            <button type="button" className="dex-icon-btn ms-auto lg:hidden" onClick={() => setOpen(false)} aria-label={t.close}><X size={17} /></button>
          </div>
          <nav className="flex-1 pb-3">
            {groups.map((g, i) => (
              <div key={i}>
                {g.label && <div className="dex-group dex-label" dir="auto">{g.label}</div>}
                <ul className="mt-1 flex flex-col gap-0.5">
                  {g.links.map((l) => (
                    <li key={l.href}>
                      <Link href={l.href} className="dex-link" title={l.label} aria-current={l.match(path) ? "page" : undefined} prefetch={l.href !== "/random" ? undefined : false}>
                        <span className="flex-none" aria-hidden="true">{l.icon}</span><span className="dex-label truncate">{l.label}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
          <div className="flex flex-none items-center gap-1 border-t border-border p-2">
            <LanguageMenu t={t} className="dex-icon-btn" />
            <ModeToggle t={t} mainIsDark={mainIsDark(site)} className="dex-icon-btn" />
            <div className="dex-label ms-1 flex min-w-0 flex-wrap gap-x-3 text-[11px] text-muted-foreground">
              <Link href="/legal" className="inline-flex min-h-7 items-center hover:text-foreground">{t.legal}</Link>
              <Link href="/report" className="inline-flex min-h-7 items-center hover:text-foreground">{t.report}</Link>
            </div>
          </div>
        </aside>
        <div className="dex-body">
          <header className="dex-top">
            <button ref={menuButton} type="button" className="dex-icon-btn lg:hidden" aria-label={w.openMenu} aria-expanded={open} aria-controls="dex-side" onClick={() => setOpen(true)}>
              <Menu size={18} />
            </button>
            <Link href="/" className="max-w-[35%] shrink-0 truncate py-2 text-sm font-extrabold sm:hidden" dir="auto">{site.name}</Link>
            <p className="hidden min-w-0 truncate text-[13px] font-bold sm:block">{pageName}</p>
            <QuickSearch />
          </header>
          {ads("header")}
          <main id="main" className="mx-auto w-full max-w-[96rem] px-3 py-4 sm:px-5">{children}</main>
          {ads("footer")}
          <footer className="border-t border-border px-4 py-4 text-[11px] text-muted-foreground">
            <div className="mx-auto flex max-w-[96rem] flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <span>{site.name}</span>
              <span className="flex flex-wrap gap-x-4">
                <Link href="/legal" className="inline-flex min-h-7 items-center hover:text-foreground">{t.legal}</Link>
                <Link href="/report" className="inline-flex min-h-7 items-center hover:text-foreground">{t.report}</Link>
                <a href={`mailto:${site.contact}`} className="inline-flex min-h-7 items-center hover:text-foreground">{t.contact}</a>
              </span>
              <SocialLinks site={site} />
            </div>
          </footer>
        </div>
      </div>
      {mechanisms}
    </SiteProvider>
  );
}
