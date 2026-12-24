"use client";
// The frame of all pages: one line of text links, the page, a small footer. All mechanisms of the kit stay.
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { Heart } from "lucide-react";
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
  const m = myWords(site.language);
  const path = usePathname() ?? "/";
  const links = [
    { href: "/", label: m.frontPage, on: path === "/" },
    { href: "/popular", label: m.popularNav, on: path.startsWith("/popular") },
    { href: "/newest", label: m.newestNav, on: path.startsWith("/newest") },
    { href: "/tags", label: m.tagsNav, on: path.startsWith("/tags") },
    { href: "/random", label: m.randomNav, on: false, plain: true },
    { href: "/me", label: m.myListNav, on: path.startsWith("/me") },
  ];
  return (
    <SiteProvider site={site}>
      {site.age_group === "18" && <AgeGate t={t} />}
      <a className="eh-skip" href="#main">{m.skipContent}</a>
      <header className="eh-top">
        <div className="eh-wrap eh-top-in">
          <Link href="/" className="eh-logo" prefetch={false}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            {site.logo_url ? <img src={site.logo_url} alt={site.name} height={28} /> : site.name}
          </Link>
          <nav className="eh-links" aria-label={t.menu}>
            {links.map((l) => l.plain
              ? <a key={l.href} href={l.href}>{l.label}</a>
              : <Link key={l.href} href={l.href} prefetch={false} aria-current={l.on ? "page" : undefined}>{l.label}</Link>)}
          </nav>
          <div className="eh-tools">
            <Link href="/me" className="eh-icon" aria-label={t.favorites} title={t.favorites} prefetch={false}><Heart aria-hidden="true" /></Link>
            <LanguageMenu t={t} className="eh-icon" />
            <ModeToggle t={t} mainIsDark={mainIsDark(site)} className="eh-icon" />
          </div>
        </div>
      </header>
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="header" /></div>
      <main id="main" className="eh-main">{children}</main>
      <div style={{ display: "contents" }}><AdPlace label={t.ad} ads={site.ads} place="footer" /></div>
      <footer className="eh-foot">
        <div className="eh-wrap">
          <span>© {site.name}</span>
          <Link href="/legal" prefetch={false}>{t.legal}</Link>
          <Link href="/report" prefetch={false}>{t.report}</Link>
          <SocialLinks site={site} />
        </div>
      </footer>
      <ClickAds ads={site.ads} />
      <PageScripts ads={site.ads} />
    </SiteProvider>
  );
}
