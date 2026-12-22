"use client";
import { Menu, Search, X } from "lucide-react";
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import type { Site } from "@/kit/cms";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { myWords } from "@/lib/words";

/** Name at the start, a few text links, search as a word, and a full-screen menu with very large links. */
export function SiteHeader({ site, dark }: { site: Site; dark: boolean }) {
  const { t, language } = useSite();
  const w = myWords(language);
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const [open, setOpen] = useState(false);
  useEffect(() => dialog.current?.close(), [path]);

  const links = [
    { href: "/films", label: w.films }, { href: "/series", label: w.series }, { href: "/me", label: t.account },
  ];
  const current = (href: string) => (path === href || path.startsWith(`${href}/`) ? "page" : undefined);

  return (
    <header className="mag-header">
      <Link href="/" className="mag-brand" aria-label={site.name}>
        {site.logo_url
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={site.logo_url} alt={site.name} height={28} style={{ height: "1.75rem", width: "auto", maxWidth: "10rem" }} />
          : site.name}
      </Link>
      <nav aria-label={t.menu} className="mag-nav">
        {links.map((l) => <Link key={l.href} href={l.href} aria-current={current(l.href)} className="mag-nav-link">{l.label}</Link>)}
      </nav>
      <div className="mag-header-tools">
        <Link href="/search" className="mag-nav-link mag-search-word" aria-current={current("/search")}>
          <Search size={15} aria-hidden="true" /> <span>{t.search}</span>
        </Link>
        <LanguageMenu t={t} className="mag-icon-button kit-mode" />
        <ModeToggle t={t} mainIsDark={dark} className="mag-icon-button kit-mode" />
        <button type="button" className="mag-icon-button" aria-expanded={open} aria-controls="mag-menu" aria-label={t.menu}
          onClick={() => dialog.current?.showModal()}>
          <Menu size={20} aria-hidden="true" />
        </button>
      </div>
      <dialog ref={dialog} id="mag-menu" className="mag-menu" aria-label={t.menu}
        onToggle={(e) => setOpen((e.currentTarget as HTMLDialogElement).open)} onClose={() => setOpen(false)}>
        <div className="mag-menu-top">
          <span className="mag-small-caps" dir="auto">{site.name}</span>
          <button type="button" className="mag-icon-button" aria-label={t.close} onClick={() => dialog.current?.close()}>
            <X size={22} aria-hidden="true" />
          </button>
        </div>
        <nav aria-label={t.menu} className="mag-menu-links">
          {[{ href: "/", label: t.home }, ...links, { href: "/search", label: t.search }].map((l, i) => (
            <Link key={l.href} href={l.href} onClick={() => dialog.current?.close()} aria-current={current(l.href)}>
              <span className="mag-small-caps" aria-hidden="true">{String(i + 1).padStart(2, "0")}</span>{l.label}
            </Link>
          ))}
        </nav>
        <div className="mag-menu-foot">
          <Link href="/report" onClick={() => dialog.current?.close()} className="mag-link">{t.report}</Link>
          <Link href="/legal" onClick={() => dialog.current?.close()} className="mag-link">{t.legal}</Link>
        </div>
      </dialog>
    </header>
  );
}
