"use client";
// Header of three levels: logo, big search and icons / main menu with wide panels / thin row of tags.
import { Bookmark, ChevronDown, Search } from "lucide-react";
import Link from "@/components/link";
import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { CategoryTile, ChannelCard, PerformerCard } from "./cards";
import type { NavData } from "./nav-data";
import { ScrollRow } from "./scroll-row";
import { SiteLogo } from "./site-logo";
import { Thumb } from "./thumb";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import { minutesText } from "@/lib/format";
import { useT } from "@/lib/use-t";
import { fill, type T } from "@/lib/words";

const iconButton = "relative inline-grid size-11 place-items-center rounded-full border border-border text-foreground hover:bg-secondary";

function SearchForm({ t, compact }: { t: T; compact?: boolean }) {
  const params = useSearchParams();
  const q = params.get("q") ?? "";
  const type = params.get("type") ?? "videos";
  return (
    <form action="/search" role="search" key={`${q}|${type}`} className={`flex h-11 w-full overflow-hidden rounded-[var(--r)] border border-border bg-background focus-within:border-[var(--brand)] focus-within:ring-2 focus-within:ring-[color-mix(in_srgb,var(--brand)_35%,transparent)] ${compact ? "" : "lg:h-12"}`}>
      <label className="sr-only" htmlFor="search-type">{t.searchIn}</label>
      <select id="search-type" name="type" defaultValue={type} className="w-[6.25rem] shrink-0 border-0 border-e border-border bg-secondary ps-2 text-xs font-bold text-foreground focus:outline-none sm:w-32 sm:ps-3 sm:text-sm">
        <option value="videos">{t.videos}</option>
        <option value="channels">{t.channels}</option>
        <option value="performers">{t.performers}</option>
      </select>
      <input
        type="search" name="q" defaultValue={q} placeholder={t.searchHint} aria-label={t.search} autoComplete="off" maxLength={100}
        className="min-w-0 flex-1 bg-transparent px-3 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
      />
      <button type="submit" aria-label={t.find} className="grid w-12 shrink-0 place-items-center bg-primary text-primary-foreground hover:brightness-110">
        <Search className="size-5" aria-hidden="true" />
      </button>
    </form>
  );
}

type Panel = "videos" | "categories" | "channels" | "performers";

export function Header({ nav, dark }: { nav: NavData; dark: boolean }) {
  const { site } = useSite();
  const { t, language } = useT();
  const { favorites } = useFavorites();
  const pathname = usePathname();
  const [open, setOpen] = useState<Panel | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const toggles = useRef<Partial<Record<Panel, HTMLButtonElement | null>>>({});
  const frame = useRef<HTMLDivElement>(null);

  const later = (value: Panel | null, ms: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setOpen(value), ms);
  };
  useEffect(() => { setOpen(null); }, [pathname]);
  useEffect(() => () => clearTimeout(timer.current), []);
  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => { if (!frame.current?.contains(event.target as Node)) setOpen(null); };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);

  if (!site) return null;
  const items: { key: string; href: string; label: string; panel?: Panel; match: string[] }[] = [
    { key: "home", href: "/", label: t.home, match: [] },
    { key: "videos", href: "/videos", label: t.videos, panel: "videos", match: ["/videos", "/title"] },
    { key: "categories", href: "/categories", label: t.categories, panel: "categories", match: ["/categories"] },
    { key: "channels", href: "/channels", label: t.channels, panel: "channels", match: ["/channels", "/channel"] },
    { key: "performers", href: "/performers", label: t.performers, panel: "performers", match: ["/performers", "/performer"] },
  ];
  const current = (item: (typeof items)[number]) => (item.key === "home" ? pathname === "/" : item.match.some((m) => pathname === m || pathname.startsWith(`${m}/`)));
  const mouse = (event: React.PointerEvent) => event.pointerType === "mouse";

  return (
    <header className="border-b border-border bg-card">
      <div
        ref={frame} className="relative z-40 bg-card lg:sticky lg:top-0"
        onPointerLeave={(e) => mouse(e) && later(null, 180)}
        onKeyDown={(e) => {
          if (e.key === "Escape" && open) { const key = open; setOpen(null); toggles.current[key]?.focus(); }
        }}
        onBlur={(e) => { if (open && !frame.current?.contains(e.relatedTarget as Node)) setOpen(null); }}
      >
        <div className="mx-auto flex w-full max-w-[1800px] flex-wrap items-center gap-x-3 gap-y-2 px-3 py-2 sm:px-4 lg:flex-nowrap lg:gap-x-5 lg:px-5">
          <Link href="/" aria-label={site.name} className="order-1 flex min-h-11 min-w-0 items-center lg:w-48 lg:shrink-0"><SiteLogo site={site} /></Link>
          <div className="order-2 ms-auto flex items-center gap-2 lg:order-3 lg:ms-0">
            <Link href="/me" aria-label={t.account} title={t.account} className={iconButton}>
              <Bookmark className="size-5" aria-hidden="true" />
              {favorites.length > 0 && (
                <span className="absolute -end-1 -top-1 grid min-w-5 place-items-center rounded-full bg-primary px-1 text-[11px] font-bold leading-5 text-primary-foreground">{favorites.length > 99 ? "99+" : favorites.length}</span>
              )}
            </Link>
            <LanguageMenu t={t} />
            <ModeToggle t={t} mainIsDark={dark} />
          </div>
          <div className="order-3 w-full lg:order-2 lg:mx-auto lg:max-w-3xl lg:flex-1">
            <Suspense fallback={<div className="h-11 rounded-[var(--r)] border border-border bg-background lg:h-12" />}><SearchForm t={t} /></Suspense>
          </div>
        </div>

        <nav aria-label={t.mainMenu} className="border-t border-border bg-background">
          <ul className="a1-scroll mx-auto flex w-full max-w-[1800px] overflow-x-auto px-1 sm:px-3 lg:overflow-visible lg:px-4">
            {items.map((item) => {
              const panelId = `panel-${item.key}`;
              return (
                <li key={item.key} className="flex shrink-0 items-stretch" onPointerEnter={(e) => mouse(e) && later(item.panel ?? null, item.panel ? 90 : 120)}>
                  <Link
                    href={item.href} aria-current={current(item) ? "page" : undefined}
                    className={`relative inline-flex min-h-11 items-center px-3 text-[13px] font-extrabold uppercase tracking-wide hover:text-[var(--brand)] lg:min-h-10 lg:px-4 ${current(item) ? "text-foreground" : "text-muted-foreground"}`}
                  >
                    {item.label}
                    {current(item) && <span aria-hidden="true" className="absolute inset-x-3 bottom-0 h-[3px] rounded-t-full bg-[var(--brand)] lg:inset-x-4" />}
                  </Link>
                  {item.panel && (
                    <button
                      type="button" ref={(el) => { toggles.current[item.panel!] = el; }} aria-expanded={open === item.panel} aria-controls={panelId}
                      aria-label={fill(t.openPanel, { name: item.label })}
                      onClick={() => setOpen(open === item.panel ? null : item.panel!)}
                      className="-ms-2 hidden w-7 place-items-center text-muted-foreground hover:text-foreground lg:grid"
                    >
                      <ChevronDown className={`size-4 transition-transform motion-reduce:transition-none ${open === item.panel ? "rotate-180" : ""}`} aria-hidden="true" />
                    </button>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>

        {open && (
          <div id={`panel-${open}`} role="region" aria-label={items.find((i) => i.panel === open)?.label} className="absolute inset-x-0 top-full z-50 hidden border-b border-border bg-card shadow-[0_18px_30px_-12px_rgb(0_0_0/0.45)] lg:block">
            <div className="mx-auto w-full max-w-[1800px] px-5 py-4">
              <PanelBody which={open} nav={nav} t={t} lang={language} />
            </div>
          </div>
        )}
      </div>

      {nav.chips.length > 0 && (
        <div className="border-t border-border bg-background">
          <ScrollRow className="mx-auto w-full max-w-[1800px] px-3 py-1.5 sm:px-4 lg:px-5" listClass="gap-1.5">
            <li className="shrink-0"><Link href="/categories" className="inline-flex min-h-8 items-center rounded-full bg-primary px-3 text-xs font-bold text-primary-foreground">{t.allCategories}</Link></li>
            {nav.chips.map((tag) => (
              <li key={tag.id} className="shrink-0">
                <Link href={`/search?tag=${tag.id}`} className="inline-flex min-h-8 items-center rounded-full border border-border bg-secondary px-3 text-xs font-semibold hover:border-[var(--brand)]" dir="auto">{tag.name}</Link>
              </li>
            ))}
          </ScrollRow>
        </div>
      )}
    </header>
  );
}

function PanelHead({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="mb-3 flex items-center justify-between gap-4">
      <p className="text-sm font-extrabold uppercase tracking-wide" dir="auto">{title}</p>
      <Link href={href} className="text-sm font-semibold hover:underline" style={{ color: "color-mix(in srgb, var(--brand) 60%, var(--kit-text))" }}>{more}</Link>
    </div>
  );
}

function PanelBody({ which, nav, t, lang }: { which: Panel; nav: NavData; t: T; lang: string }) {
  const sortLabel: Record<string, string> = {
    newest: t.sortNewest, popular: t.sortPopular, updated: t.sortUpdated, longest: t.sortLongest, shortest: t.sortShortest, oldest: t.sortOldest,
  };
  if (which === "videos") {
    const sorts = nav.sorts.filter((s) => sortLabel[s]);
    return (
      <div className="grid grid-cols-[14rem_1fr] gap-6">
        <div>
          <PanelHead title={t.videos} href="/videos" more={t.allVideos} />
          <ul className="grid gap-0.5">
            {sorts.map((s) => (
              <li key={s}><Link href={`/videos?sort=${s}`} className="flex min-h-9 items-center rounded-[var(--r)] px-2.5 text-sm font-semibold hover:bg-secondary">{sortLabel[s]}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="mb-3 text-sm font-extrabold uppercase tracking-wide">{t.newestVideos}</p>
          <ul className="grid grid-cols-4 gap-3">
            {nav.videos.map((v) => (
              <li key={v.id} className="group/card min-w-0">
                <Link href={`/title/${v.id}`} className="block">
                  <Thumb src={v.cover} seed={v.name} className="rounded-[var(--r)]">
                    {v.minutes && <span className="kit-on-media absolute bottom-1 end-1 rounded-sm bg-black/80 px-1.5 py-0.5 text-[11px] font-bold leading-none text-white">{minutesText(v.minutes, lang)}</span>}
                  </Thumb>
                  <span className="mt-1 line-clamp-2 text-[13px] font-bold leading-snug" dir="auto">{v.name}</span>
                  {v.channel && <span className="block truncate text-xs text-muted-foreground">{v.channel}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }
  if (which === "categories") {
    return (
      <>
        <PanelHead title={t.categories} href="/categories" more={t.allCategories} />
        <ul className="grid grid-cols-6 gap-2.5">
          {nav.panelTags.map((tag) => <li key={tag.id} className="min-w-0"><CategoryTile tag={tag} /></li>)}
        </ul>
      </>
    );
  }
  if (which === "channels") {
    return (
      <>
        <PanelHead title={t.channels} href="/channels" more={t.allChannels} />
        <ul className="grid grid-cols-8 gap-3">
          {nav.channels.slice(0, 8).map((c) => <li key={c.id} className="min-w-0"><ChannelCard channel={c} /></li>)}
        </ul>
      </>
    );
  }
  return (
    <>
      <PanelHead title={t.performers} href="/performers" more={t.allPerformers} />
      <ul className="grid grid-cols-8 gap-3">
        {nav.performers.slice(0, 8).map((p) => <li key={p.id} className="min-w-0"><PerformerCard performer={p} /></li>)}
      </ul>
    </>
  );
}
