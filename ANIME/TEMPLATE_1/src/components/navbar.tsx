"use client";

import { useSite } from "@/components/site-context";

import Link from "next/link";
import { cn } from "@/lib/utils";

import Container from "./container";
import { Separator } from "./ui/separator";

import { nightTokyo } from "@/utils/fonts";
import { ROUTES } from "@/constants/routes";
import React, { ReactNode, useState } from "react";

import SearchBar from "./search-bar";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { MenuIcon, X } from "lucide-react";
import useScrollPosition from "@/hooks/use-scroll-position";
import { Sheet, SheetClose, SheetContent, SheetTrigger } from "./ui/sheet";

const menuItems: Array<{ title: string; href?: string }> = [
  // {
  //   title: "Home",
  //   href: ROUTES.HOME,
  // },
  // {
  //   title: "Catalog",
  // },
  // {
  //   title: "News",
  // },
  // {
  //   title: "Collection",
  // },
];

type NavProps = { name: string; logo: string; listLabel: string; mainIsDark: boolean };

const NavBar = ({ name, logo, listLabel, mainIsDark }: NavProps) => {
  const { t } = useSite();
  const { y } = useScrollPosition();
  const isHeaderSticky = y > 0;

  return (
    <div
      className={cn([
        "fixed top-0 left-0 right-0 h-fit w-full z-[100] transition-all duration-300",
        "backdrop-blur-xl backdrop-saturate-150 border-b",
        isHeaderSticky
          ? "bg-background/80 border-border shadow-[0_8px_32px_0_rgba(0,0,0,0.37)]"
          : "bg-background/40 border-border",
      ])}
    >
      <Container className="flex items-center justify-between py-2 gap-20 ">
        <Link
          href={ROUTES.HOME}
          className="flex items-center gap-1 cursor-pointer"
        >
          {logo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={logo} alt="" width={48} height={48} className="h-12 w-12 object-contain" />
          )}
          <h1
            className={cn([
              // The decorative font has only basic Latin letters: other names use the main font.
              /^[\x20-\x7E]*$/.test(name) && nightTokyo.className,
              "text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-foreground to-[var(--brand)] tracking-widest",
            ])}
          >
            {name}
          </h1>
        </Link>

        <div className="hidden lg:flex items-center gap-10 ml-20">
          {menuItems.map((menu, idx) => (
            <Link href={menu.href || "#"} key={idx}>
              {menu.title}
            </Link>
          ))}
        </div>
        <div className="w-1/3 hidden lg:flex items-center gap-5">
          <SearchBar />
          <LanguageMenu t={t} />
          <ModeToggle t={t} mainIsDark={mainIsDark} />
          <Link href="/me" prefetch={false} className="shrink-0 font-semibold hover:text-[var(--brand)]">{listLabel}</Link>
        </div>
        <div className="lg:hidden flex items-center gap-5">
          <LanguageMenu t={t} />
          <ModeToggle t={t} mainIsDark={mainIsDark} />
          <MobileMenuSheet trigger={<MenuIcon suppressHydrationWarning aria-label={t.menu} />} listLabel={listLabel} />
        </div>
      </Container>
    </div>
  );
};

const MobileMenuSheet = ({ trigger, listLabel }: { trigger: ReactNode; listLabel: string }) => {
  const [open, setOpen] = useState<boolean>(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger>{trigger}</SheetTrigger>
      <SheetContent
        className="flex flex-col w-[80vw] z-[150]"
        hideCloseButton
        onOpenAutoFocus={(e) => e.preventDefault()}
        onCloseAutoFocus={(e) => e.preventDefault()}
      >
        <div className="w-full h-full relative">
          <SheetClose className="absolute top-0 right-0">
            <X />
          </SheetClose>
          <div className="flex flex-col gap-5 mt-10">
            {menuItems.map((menu, idx) => (
              <Link
                href={menu.href || "#"}
                key={idx}
                onClick={() => setOpen(false)}
              >
                {menu.title}
              </Link>
            ))}
            <Link href="/me" prefetch={false} onClick={() => setOpen(false)}>{listLabel}</Link>
            <Separator />
            <SearchBar onAnimeClick={() => setOpen(false)} />
          </div>
        </div>
      </SheetContent>
    </Sheet>
  );
};

export default NavBar;
