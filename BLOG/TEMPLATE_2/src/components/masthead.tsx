"use client";
import type { Site } from "@/kit/cms";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { mainIsDark } from "@/kit/seo";
import type { Words } from "@/kit/text";
import { blogData } from "@/lib/page-data";

/** The name and the tools, then the bar of the categories, which stays on the screen (globals.css). Normal links: each page is complete HTML. */
export function Masthead({ site, t }: { site: Site; t: Words }) {
  const path = window.location.pathname.replace(/\/+$/, "") || "/";
  const current = (href: string) => (path === href ? "page" : undefined);
  const { categories } = blogData();
  return (
    <>
      <div className="bk-head-in">
        <a href="/" className="bk-name" aria-label={site.name}>
          {site.logo_url ? <img src={site.logo_url} alt="" width={36} height={36} /> : null}
          <span dir="auto">{site.name}</span>
        </a>
        <div className="bk-tools">
          <a href="/search" className="kit-mode" aria-label={t.search} title={t.search} aria-current={current("/search")}>
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" />
            </svg>
          </a>
          <LanguageMenu t={t} />
          <ModeToggle t={t} mainIsDark={mainIsDark(site)} />
        </div>
      </div>
      {categories.length > 0 && (
        <nav className="bk-nav" aria-label={t.menu}>
          {categories.map((c) => (
            <a key={c.slug} href={`/category/${c.slug}`} aria-current={current(`/category/${c.slug}`)} dir="auto">{c.name}</a>
          ))}
        </nav>
      )}
    </>
  );
}
