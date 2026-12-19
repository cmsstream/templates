"use client";
// The mega menu row: four sections with dropdown panels on computers, a drawer with folding lists on phones.
import { ChevronDown, Menu, X } from "lucide-react";
import Link from "@/components/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

type Section = { key: string; label: string; href: string; text: string; links: { label: string; href: string }[] };

function useSections(): Section[] {
  const { t, language } = useSite();
  const w = myWords(language);
  return [
    { key: "comics", label: w.newComics, href: "/comics", text: w.menuNewDesc, links: [
      { label: w.justReleased, href: "/comics" }, { label: w.earlier, href: "/comics?page=2" }, { label: w.series, href: "/series?sort=newest" }] },
    { key: "series", label: w.series, href: "/series", text: w.menuSeriesDesc, links: [
      { label: t.sortNameAZ, href: "/series?sort=az" }, { label: w.sortNameZA, href: "/series?sort=za" },
      { label: t.sortRecentlyUpdated, href: "/series?sort=updated" }, { label: t.sortRecentlyAdded, href: "/series?sort=newest" },
      { label: w.sortOldestAdded, href: "/series?sort=oldest" }] },
    { key: "characters", label: t.characters, href: "/characters", text: w.menuCharactersDesc, links: [
      { label: t.characters, href: "/characters" }, { label: t.search, href: "/search?tab=characters" }] },
    { key: "publishers", label: w.publishers, href: "/publishers", text: w.menuPublishersDesc, links: [
      { label: w.publishers, href: "/publishers" }, { label: w.series, href: "/search?tab=series" }] },
  ];
}

const active = (path: string, href: string) => (href === "/comics" ? path === "/comics" : path === href.split("?")[0] || path.startsWith(`${href.split("?")[0]}/`));

export function MegaNav() {
  const { t, language } = useSite();
  const w = myWords(language);
  const sections = useSections();
  const path = usePathname();
  const [open, setOpen] = useState<string | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const buttons = useRef<Record<string, HTMLButtonElement | null>>({});
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => setOpen(null), [path]);
  useEffect(() => {
    if (!open) return;
    const outside = (e: PointerEvent) => { if (!root.current?.contains(e.target as Node)) setOpen(null); };
    document.addEventListener("pointerdown", outside);
    return () => document.removeEventListener("pointerdown", outside);
  }, [open]);

  const cancel = () => { if (timer.current) clearTimeout(timer.current); };
  const hover = (key: string) => (e: React.PointerEvent) => { if (e.pointerType === "mouse") { cancel(); setOpen(key); } };
  const leave = (e: React.PointerEvent) => { if (e.pointerType === "mouse") { cancel(); timer.current = setTimeout(() => setOpen(null), 160); } };
  function key(e: React.KeyboardEvent) {
    if (e.key === "Escape" && open) {
      const back = buttons.current[open];
      setOpen(null);
      back?.focus();
    }
  }

  return (
    <div ref={root} onKeyDown={key} onPointerLeave={leave} className="relative">
      <nav aria-label={w.browse} className="cx-wrap hidden md:block">
        <ul className="cx-nav-row m-0 list-none p-0">
          {sections.map((s) => (
            <li key={s.key} className={`cx-nav-item ${open === s.key ? "is-open" : ""}`} onPointerEnter={hover(s.key)}>
              <Link href={s.href} aria-current={active(path, s.href) ? "page" : undefined}>{s.label}</Link>
              <button type="button" ref={(el) => { buttons.current[s.key] = el; }} aria-expanded={open === s.key} aria-controls={`panel-${s.key}`}
                aria-label={s.label} onClick={() => setOpen(open === s.key ? null : s.key)}>
                <ChevronDown size={16} aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {sections.map((s) => open === s.key && (
        <div key={s.key} id={`panel-${s.key}`} className="cx-panel" onPointerEnter={hover(s.key)}>
          <div className="cx-wrap">
            <div>
              <h2 className="cx-display">{s.label}</h2>
              <p className="cx-muted m-0 mb-4" dir="auto">{s.text}</p>
              <Link href={s.href} className="cx-btn">{w.seeAll}</Link>
            </div>
            <ul>{s.links.map((l) => <li key={l.href + l.label}><Link href={l.href}>{l.label}</Link></li>)}</ul>
          </div>
        </div>
      ))}
    </div>
  );
}

/** The phone menu: a native dialog, so Escape and focus work without more code. */
export function MenuDrawer() {
  const { t, language } = useSite();
  const sections = useSections();
  const w = myWords(language);
  const path = usePathname();
  const dialog = useRef<HTMLDialogElement>(null);
  const opener = useRef<HTMLButtonElement>(null);
  useEffect(() => dialog.current?.close(), [path]);
  return (
    <>
      <button ref={opener} type="button" className="cx-iconbtn cx-mobile-only" aria-label={t.menu} onClick={() => dialog.current?.showModal()}>
        <Menu size={24} aria-hidden="true" />
      </button>
      <dialog ref={dialog} className="cx-drawer" aria-label={t.menu} onClick={(e) => { if (e.target === dialog.current) dialog.current?.close(); }}
        onClose={() => opener.current?.focus()}>
        <div className="flex items-center justify-between px-3 py-2">
          <span className="cx-display text-lg">{w.browse}</span>
          <button type="button" className="cx-iconbtn" aria-label={t.close} onClick={() => dialog.current?.close()}><X size={22} aria-hidden="true" /></button>
        </div>
        {sections.map((s) => (
          <details key={s.key}>
            <summary>{s.label}<ChevronDown size={18} aria-hidden="true" /></summary>
            <Link href={s.href}>{w.seeAll}: {s.label}</Link>
            {s.links.map((l) => <Link key={l.href + l.label} href={l.href}>{l.label}</Link>)}
          </details>
        ))}
        <Link href="/me" className="cx-drawer-me flex min-h-12 items-center px-5 font-semibold">{t.account}</Link>
      </dialog>
    </>
  );
}
