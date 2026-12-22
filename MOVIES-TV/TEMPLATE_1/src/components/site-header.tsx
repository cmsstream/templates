"use client";
import { User } from "lucide-react";
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { HeaderSearch } from "@/components/header-search";
import { useSite } from "@/components/site-context";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { mainIsDark } from "@/kit/seo";

/** Pages that start with a big picture: the top bar is transparent there until the visitor scrolls. */
const onPicture = (path: string) => path === "/" || /^\/title\/[^/]+$/.test(path);

export function SiteHeader() {
  const { site, t, m } = useSite();
  const path = usePathname();
  const [scrolled, setScrolled] = useState(false);
  const clear = onPicture(path) && !scrolled;

  useEffect(() => {
    const check = () => setScrolled(window.scrollY > 24);
    check();
    window.addEventListener("scroll", check, { passive: true });
    return () => window.removeEventListener("scroll", check);
  }, []);

  if (!site) return null;
  const nav = [
    { href: "/", label: t.home }, { href: "/browse/series", label: m.series }, { href: "/browse/films", label: m.films },
    { href: "/new", label: m.newPopular }, { href: "/me", label: m.myList },
  ];
  const current = (to: string) => (to === "/" ? path === "/" : path === to || path.startsWith(`${to}/`));
  const link = (to: string) =>
    `inline-flex min-h-11 items-center whitespace-nowrap px-1 text-sm transition-colors ${current(to) ? "font-bold" : "font-medium opacity-75 hover:opacity-100"}`;

  return (
    <header className={`fixed inset-x-0 top-0 z-40 transition-colors duration-300 ${clear ? "kit-on-media" : "border-b border-border bg-background text-foreground"}`}>
      {clear && <div className="nf-fade-top pointer-events-none absolute inset-0 -z-10" aria-hidden="true" />}
      <div className="relative flex h-14 items-center gap-4 px-[var(--gutter)] md:h-[4.25rem] md:gap-8">
        <Link href="/" aria-label={site.name} className="shrink-0 focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-current">
          {site.logo_url ? (
            <img src={site.logo_url} alt={site.name} className="h-6 w-auto max-w-40 md:h-7" />
          ) : (
            <span className="block max-w-36 truncate font-[family-name:var(--font-heading)] text-xl font-black uppercase tracking-tight text-[color-mix(in_srgb,var(--brand)_62%,currentColor)] md:max-w-56 md:text-2xl" dir="auto">
              {site.name}
            </span>
          )}
        </Link>
        <nav aria-label={m.primaryNav} className="hidden min-w-0 items-center gap-4 md:flex lg:gap-5">
          {nav.map((n) => (
            <Link key={n.href} href={n.href} aria-current={current(n.href) ? "page" : undefined} className={link(n.href)}>{n.label}</Link>
          ))}
        </nav>
        <div className="ms-auto flex items-center gap-0.5">
          <Suspense fallback={null}><HeaderSearch /></Suspense>
          <LanguageMenu t={t} className="grid size-11 place-items-center rounded-full text-inherit hover:bg-[color-mix(in_srgb,currentColor_15%,transparent)] focus-visible:outline-3 focus-visible:outline-current" />
          <ModeToggle t={t} mainIsDark={mainIsDark(site)} className="grid size-11 place-items-center rounded-full text-inherit hover:bg-[color-mix(in_srgb,currentColor_15%,transparent)] focus-visible:outline-3 focus-visible:outline-current" />
          <Link href="/me" aria-label={t.account} title={t.account}
            className="grid size-11 place-items-center rounded-full hover:bg-[color-mix(in_srgb,currentColor_15%,transparent)] focus-visible:outline-3 focus-visible:outline-current">
            <User className="size-5" aria-hidden="true" />
          </Link>
        </div>
      </div>
      <nav aria-label={m.primaryNav} className="flex gap-3 overflow-x-auto px-[var(--gutter)] md:hidden [scrollbar-width:none]">
        {nav.map((n) => (
          <Link key={n.href} href={n.href} aria-current={current(n.href) ? "page" : undefined} className={link(n.href)}>{n.label}</Link>
        ))}
      </nav>
    </header>
  );
}
