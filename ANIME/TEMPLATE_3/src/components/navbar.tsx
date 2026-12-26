"use client";
// AniMovie navigation. Wide screens: a floating bar with the name, a pill menu in the middle and the search field.
// Phones: a small top bar (name, search, mode) and a tab bar at the bottom of the screen, in thumb reach.
import { useSite } from "@/components/site-context";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import React from "react";

import SearchBar from "./search-bar";
import { InstallButton } from "@/kit/install-button";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { Flag, Home, ListVideo, Search } from "lucide-react";
import useScrollPosition from "@/hooks/use-scroll-position";
import { ROUTES } from "@/constants/routes";

type NavProps = { name: string; logo: string; listLabel: string; mainIsDark: boolean };

const useItems = (listLabel: string) => {
  const { t } = useSite();
  return [
    { href: ROUTES.HOME, label: t.home, icon: Home },
    { href: ROUTES.SEARCH, label: t.search, icon: Search },
    { href: "/me", label: listLabel, icon: ListVideo },
    { href: "/report", label: t.report, icon: Flag },
  ];
};

const isActive = (pathname: string, href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

/** The search field is at the top of the search page: also when that page is already open and scrolled. */
const toTop = () => window.scrollTo(0, 0);

const NavBar = ({ name, logo, listLabel, mainIsDark }: NavProps) => {
  const { t } = useSite();
  const pathname = usePathname() || "/";
  const { y } = useScrollPosition();
  const items = useItems(listLabel);

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-[100] pl-[max(0.75rem,env(safe-area-inset-left))] pr-[max(0.75rem,env(safe-area-inset-right))] pt-[calc(0.75rem+env(safe-area-inset-top))] sm:pl-[max(1.5rem,env(safe-area-inset-left))] sm:pr-[max(1.5rem,env(safe-area-inset-right))]">
        <div
          className={cn(
            "mx-auto flex h-14 max-w-6xl items-center gap-3 rounded-full border border-border px-3 transition-colors duration-300 sm:px-4",
            y > 0 ? "bg-background/90 shadow-lg backdrop-blur-md" : "bg-background/70 backdrop-blur-md",
          )}
        >
          <Link href={ROUTES.HOME} className="flex min-w-0 items-center gap-2 font-bold">
            {logo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logo} alt="" width={36} height={36} className="h-9 w-9 shrink-0 rounded-full object-cover" />
            ) : (
              <span aria-hidden="true" className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-[var(--brand)] text-[var(--brand-ink)]">
                {name.slice(0, 1).toUpperCase()}
              </span>
            )}
            <span className="truncate">{name}</span>
          </Link>

          <nav aria-label={t.menu} className="mx-auto hidden items-center gap-1 rounded-full bg-secondary p-1 md:flex">
            {items.slice(0, 3).map((item) => (
              <Link
                key={item.href}
                href={item.href}
                prefetch={item.href === "/me" ? false : undefined}
                aria-current={isActive(pathname, item.href) ? "page" : undefined}
                className={cn(
                  "rounded-full px-4 py-1.5 text-sm font-medium transition-colors",
                  isActive(pathname, item.href)
                    ? "bg-background text-[var(--brand)] shadow-sm"
                    : "text-[var(--kit-muted)] hover:text-[var(--kit-text)]",
                )}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="ml-auto flex items-center gap-1 sm:gap-2 md:ml-0">
            <div className="hidden w-64 lg:block">
              <SearchBar />
            </div>
            <Link href={ROUTES.SEARCH} onClick={toTop} aria-label={t.search} className="grid h-10 w-10 place-items-center rounded-full hover:bg-secondary lg:hidden">
              <Search className="h-5 w-5" aria-hidden />
            </Link>
            <InstallButton t={t} />
            <LanguageMenu t={t} />
            <ModeToggle t={t} mainIsDark={mainIsDark} />
          </div>
        </div>
      </header>

      {/* Phones: the tab bar at the bottom. */}
      <nav
        aria-label={t.menu}
        className="fixed inset-x-0 bottom-0 z-[100] border-t border-border bg-background/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md md:hidden"
      >
        <ul className="grid grid-cols-4">
          {items.map(({ href, label, icon: Icon }) => (
            <li key={href}>
              <Link
                href={href}
                onClick={href === ROUTES.SEARCH ? toTop : undefined}
                prefetch={href === "/me" || href === "/report" ? false : undefined}
                aria-current={isActive(pathname, href) ? "page" : undefined}
                className={cn(
                  "flex h-16 flex-col items-center justify-center gap-1 text-[11px] font-medium",
                  isActive(pathname, href) ? "text-[var(--brand)]" : "text-[var(--kit-muted)]",
                )}
              >
                <Icon className="h-5 w-5" aria-hidden />
                <span className="max-w-full truncate px-1">{label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </>
  );
};

export default NavBar;
