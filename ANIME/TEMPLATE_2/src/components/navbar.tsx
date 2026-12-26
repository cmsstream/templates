"use client";
// Anistream top bar: a menu button that opens a side drawer, the name, then search, mode and "My list".
// The bar is clear over the hero and blurs when the page scrolls.
import { useSite } from "@/components/site-context";

import Link from "next/link";
import { cn } from "@/lib/utils";
import React, { useState } from "react";

import SearchBar from "./search-bar";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { Home, ListVideo, MenuIcon, Search, Flag, Tags, X } from "lucide-react";
import useScrollPosition from "@/hooks/use-scroll-position";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "./ui/sheet";
import { ROUTES } from "@/constants/routes";
import { genres } from "@/constants/search-filters";

type NavProps = { name: string; logo: string; listLabel: string; mainIsDark: boolean };

const MENU_GENRES = ["action", "adventure", "comedy", "drama", "fantasy", "horror", "mecha", "mystery", "romance", "sci-fi", "slice-of-life", "sports", "supernatural", "thriller"];

/** The search field is at the top of the search page: also when that page is already open and scrolled. */
const toTop = () => window.scrollTo(0, 0);

const NavBar = ({ name, logo, listLabel, mainIsDark }: NavProps) => {
  const { t } = useSite();
  const { y } = useScrollPosition();

  return (
    <header
      className={cn([
        "fixed inset-x-0 top-0 z-[100] h-[72px] transition-colors duration-300",
        // Small screens: always a background (the name is over the picture there). Large screens: clear at the top.
        y > 0 ? "bg-background/80 backdrop-blur-[10px] border-b border-border" : "bg-background/80 backdrop-blur-[10px] lg:bg-transparent lg:backdrop-blur-none",
      ])}
    >
      <div className="flex h-full items-center gap-3 px-3 sm:px-5">
        <SideMenu name={name} listLabel={listLabel} />
        <Link href={ROUTES.HOME} className="flex min-w-0 items-center gap-2 font-semibold">
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" width={40} height={40} className="h-10 w-10 shrink-0 object-contain" />
          )}
          <span className="truncate text-lg">{name}</span>
        </Link>
        <div className="ml-auto flex items-center gap-2 rounded-[var(--kit-radius)] bg-background/70 p-1 backdrop-blur-md">
          <div className="hidden w-[min(28rem,40vw)] lg:block">
            <SearchBar />
          </div>
          <Link
            href={ROUTES.SEARCH}
            onClick={toTop}
            aria-label={t.search}
            className="rounded-[var(--kit-radius)] flex h-10 w-10 items-center justify-center bg-card hover:bg-secondary lg:hidden"
          >
            <Search className="h-5 w-5" aria-hidden />
          </Link>
          <LanguageMenu t={t} />
          <ModeToggle t={t} mainIsDark={mainIsDark} />
          <Link
            href="/me"
            prefetch={false}
            className="rounded-[var(--kit-radius)] hidden h-10 items-center bg-card px-4 text-sm font-semibold hover:bg-[var(--brand)] hover:text-[var(--brand-ink)] sm:flex"
          >
            {listLabel}
          </Link>
        </div>
      </div>
    </header>
  );
};

const SideMenu = ({ name, listLabel }: { name: string; listLabel: string }) => {
  const { t } = useSite();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const item = "flex items-center gap-3 border-b border-dashed border-border px-5 py-3 font-semibold hover:bg-secondary";

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger aria-label={t.menu} className="rounded-[var(--kit-radius)] flex h-10 w-10 shrink-0 items-center justify-center hover:bg-card">
        <MenuIcon className="h-6 w-6" aria-hidden />
      </SheetTrigger>
      <SheetContent side="left" hideCloseButton className="z-[150] flex w-[16rem] flex-col gap-0 overflow-y-auto bg-background/95 p-0 backdrop-blur-md">
        <div className="flex h-[72px] items-center justify-between px-5">
          <SheetTitle className="truncate text-base">{name}</SheetTitle>
          <SheetClose aria-label={t.close} className="rounded-[var(--kit-radius)] flex h-10 w-10 items-center justify-center hover:bg-card">
            <X className="h-5 w-5" aria-hidden />
          </SheetClose>
        </div>
        <nav className="flex flex-col" aria-label={t.menu}>
          <Link href={ROUTES.HOME} onClick={close} className={item}><Home className="h-5 w-5" aria-hidden />{t.home}</Link>
          <Link href={ROUTES.SEARCH} onClick={() => { close(); toTop(); }} className={item}><Search className="h-5 w-5" aria-hidden />{t.search}</Link>
          <Link href="/me" prefetch={false} onClick={close} className={item}><ListVideo className="h-5 w-5" aria-hidden />{listLabel}</Link>
          <Link href="/report" prefetch={false} onClick={close} className={item}><Flag className="h-5 w-5" aria-hidden />{t.report}</Link>
        </nav>
        <div className="px-5 pb-6 pt-4">
          <p className="mb-3 flex items-center gap-3 font-semibold"><Tags className="h-5 w-5" aria-hidden />{t.genres}</p>
          <ul className="grid grid-cols-2 gap-2">
            {genres.filter((g) => MENU_GENRES.includes(g.value)).map((g) => (
              <li key={g.value}>
                <Link
                  href={`${ROUTES.SEARCH}?genres=${g.value}`}
                  onClick={close}
                  className="rounded-[var(--kit-radius)] line-clamp-1 block bg-card px-2 py-1 text-sm hover:bg-[var(--brand)] hover:text-[var(--brand-ink)]"
                >
                  {t[g.labelKey]}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default NavBar;
