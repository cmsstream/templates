"use client";
// ani-fire "broadcast" navigation. Wide screens: an icon rail, always visible at the left (name initial, the pages,
// the mode). Phones: a small top bar; the menu button opens a full-screen menu with large links.
import { useSite } from "@/components/site-context";

import Link from "next/link";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import { Flag, Home, ListVideo, MenuIcon, Search, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { ROUTES } from "@/constants/routes";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";

type NavProps = { name: string; logo: string; listLabel: string; mainIsDark: boolean };

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

const Mark = ({ name, logo, size }: { name: string; logo: string; size: string }) =>
  logo ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={logo} alt="" width={40} height={40} className={cn(size, "shrink-0 object-contain")} />
  ) : (
    <span aria-hidden="true" className={cn(size, "grid shrink-0 place-items-center bg-[var(--brand)] font-black text-[var(--brand-ink)]")}>
      {name.slice(0, 1).toUpperCase()}
    </span>
  );

/** The search field is at the top of the search page: also when that page is already open and scrolled. */
const toTop = () => window.scrollTo(0, 0);

const NavBar = ({ name, logo, listLabel, mainIsDark }: NavProps) => {
  const { t } = useSite();
  const pathname = usePathname() || "/";
  const [open, setOpen] = useState(false);
  const items = [
    { href: ROUTES.HOME, label: t.home, icon: Home },
    { href: ROUTES.SEARCH, label: t.search, icon: Search },
    { href: "/me", label: listLabel, icon: ListVideo },
    { href: "/report", label: t.report, icon: Flag },
  ];

  return (
    <>
      {/* Wide screens: the icon rail. */}
      <aside className="fixed inset-y-0 left-0 z-[100] hidden w-[76px] flex-col items-center border-r border-border bg-card py-4 lg:flex rtl:left-auto rtl:right-0 rtl:border-l rtl:border-r-0">
        <Link href={ROUTES.HOME} aria-label={name} title={name}>
          <Mark name={name} logo={logo} size="h-11 w-11 rounded-[var(--kit-radius)] text-xl" />
        </Link>
        <nav aria-label={t.menu} className="mt-8 flex flex-1 flex-col gap-1">
          {items.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              onClick={href === ROUTES.SEARCH ? toTop : undefined}
              prefetch={href === "/me" || href === "/report" ? false : undefined}
              aria-current={isActive(pathname, href) ? "page" : undefined}
              className={cn(
                "relative flex w-[64px] flex-col items-center gap-1 rounded-[var(--kit-radius)] py-2.5 text-[10px] font-semibold",
                isActive(pathname, href) ? "bg-secondary text-[var(--brand)]" : "text-[var(--kit-muted)] hover:text-[var(--kit-text)]",
              )}
            >
              {isActive(pathname, href) && <span aria-hidden="true" className="absolute -left-[6px] top-2 bottom-2 w-[3px] rounded-full bg-[var(--brand)]" />}
              <Icon className="h-5 w-5" aria-hidden />
              <span className="max-w-full truncate px-1">{label}</span>
            </Link>
          ))}
        </nav>
        <LanguageMenu t={t} />
        <ModeToggle t={t} mainIsDark={mainIsDark} />
      </aside>

      {/* Phones and tablets: the top bar and the full-screen menu. */}
      <header className="fixed inset-x-0 top-0 z-[100] flex h-14 items-center gap-3 border-b border-border bg-background/90 px-3 backdrop-blur-md lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger aria-label={t.menu} className="grid h-10 w-10 place-items-center rounded-[var(--kit-radius)] hover:bg-secondary">
            <MenuIcon className="h-6 w-6" aria-hidden />
          </SheetTrigger>
          <SheetContent side="top" hideCloseButton className="z-[150] flex h-[100dvh] flex-col bg-background p-0">
            <div className="flex h-14 items-center justify-between border-b border-border px-3">
              <SheetTitle className="flex items-center gap-2 text-base">
                <Mark name={name} logo={logo} size="h-8 w-8 rounded-[var(--kit-radius)]" />{name}
              </SheetTitle>
              <SheetClose aria-label={t.close} className="grid h-10 w-10 place-items-center rounded-[var(--kit-radius)] hover:bg-secondary">
                <X className="h-6 w-6" aria-hidden />
              </SheetClose>
            </div>
            <nav aria-label={t.menu} className="flex flex-col px-4 py-6">
              {items.map(({ href, label, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  onClick={() => { setOpen(false); if (href === ROUTES.SEARCH) toTop(); }}
                  prefetch={href === "/me" || href === "/report" ? false : undefined}
                  aria-current={isActive(pathname, href) ? "page" : undefined}
                  className={cn("flex items-center gap-4 border-b border-border py-4 text-2xl font-bold",
                    isActive(pathname, href) && "text-[var(--brand)]")}
                >
                  <Icon className="h-6 w-6" aria-hidden />{label}
                </Link>
              ))}
            </nav>
          </SheetContent>
        </Sheet>
        <Link href={ROUTES.HOME} className="flex min-w-0 items-center gap-2 font-bold">
          <Mark name={name} logo={logo} size="h-8 w-8 rounded-[var(--kit-radius)]" />
          <span className="truncate">{name}</span>
        </Link>
        <div className="ml-auto flex items-center gap-1">
          <Link href={ROUTES.SEARCH} onClick={toTop} aria-label={t.search} className="grid h-10 w-10 place-items-center rounded-[var(--kit-radius)] hover:bg-secondary">
            <Search className="h-5 w-5" aria-hidden />
          </Link>
          <LanguageMenu t={t} />
          <ModeToggle t={t} mainIsDark={mainIsDark} />
        </div>
      </header>
    </>
  );
};

export default NavBar;
