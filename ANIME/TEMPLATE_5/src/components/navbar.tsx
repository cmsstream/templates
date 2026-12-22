"use client";
// anirohi navigation: a thin bar with the name, text links and a search button that opens a command palette
// (also with Ctrl+K or Cmd+K). Phones: the links move to a second thin row under the bar.
import { useSite } from "@/components/site-context";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useEffect, useState } from "react";
import { Search } from "lucide-react";

import { cn } from "@/lib/utils";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { ROUTES } from "@/constants/routes";
import SearchBar from "./search-bar";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";

type NavProps = { name: string; logo: string; listLabel: string; mainIsDark: boolean };

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

const NavBar = ({ name, logo, listLabel, mainIsDark }: NavProps) => {
  const { t } = useSite();
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const [mac, setMac] = useState(false);

  useEffect(() => {
    setMac(/Mac|iPhone|iPad/.test(navigator.platform));
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const links = [
    { href: ROUTES.HOME, label: t.home },
    { href: ROUTES.SEARCH, label: t.search },
    { href: "/me", label: listLabel },
  ];
  const linkClass = (href: string) =>
    cn("text-sm transition-colors", isActive(pathname, href) ? "text-[var(--kit-text)]" : "text-[var(--kit-muted)] hover:text-[var(--kit-text)]");

  return (
    <header className="fixed inset-x-0 top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-7xl items-center gap-8 px-4 sm:px-6">
        <Link href={ROUTES.HOME} className="flex min-w-0 items-center gap-2">
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" width={28} height={28} className="h-7 w-7 shrink-0 object-contain" />
          )}
          <span className="truncate font-[family-name:var(--font-heading)] text-xl">{name}</span>
        </Link>
        <nav aria-label={t.menu} className="hidden items-center gap-6 md:flex">
          {links.map((l) => (
            <Link key={l.href} href={l.href} prefetch={l.href === "/me" ? false : undefined}
              aria-current={isActive(pathname, l.href) ? "page" : undefined} className={linkClass(l.href)}>
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t.search}
            aria-keyshortcuts="Control+K Meta+K"
            className="flex h-9 items-center gap-2 rounded-[var(--kit-radius)] border border-border bg-secondary/60 px-3 text-sm text-[var(--kit-muted)] hover:text-[var(--kit-text)]"
          >
            <Search className="h-4 w-4" aria-hidden />
            <span className="hidden sm:inline">{t.search}</span>
            <kbd className="hidden rounded border border-border px-1.5 text-[11px] sm:inline">{mac ? "⌘" : "Ctrl"} K</kbd>
          </button>
          <LanguageMenu t={t} />
          <ModeToggle t={t} mainIsDark={mainIsDark} />
        </div>
      </div>
      <nav aria-label={t.menu} className="flex h-10 items-center gap-6 overflow-x-auto border-t border-border px-4 md:hidden">
        {links.map((l) => (
          <Link key={l.href} href={l.href} prefetch={l.href === "/me" ? false : undefined}
            aria-current={isActive(pathname, l.href) ? "page" : undefined} className={cn(linkClass(l.href), "shrink-0")}>
            {l.label}
          </Link>
        ))}
      </nav>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="top-[18%] max-w-xl translate-y-0 gap-3 p-4 data-[state=open]:slide-in-from-top-[10%]">
          <DialogTitle className="text-sm font-normal text-[var(--kit-muted)]">{t.searchFor}</DialogTitle>
          <SearchBar onAnimeClick={() => setOpen(false)} />
        </DialogContent>
      </Dialog>
    </header>
  );
};

export default NavBar;
