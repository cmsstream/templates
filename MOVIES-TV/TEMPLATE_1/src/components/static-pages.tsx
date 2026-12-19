"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
import { notFound, usePathname, useSearchParams, useSelectedLayoutSegments } from "next/navigation";
import { useEffect, useState } from "react";
import { CatalogDown } from "@/catalog";
import { CatalogDownNote } from "@/components/catalog-down";
import { ModalFrame } from "@/components/modal-frame";
import { useSite } from "@/components/site-context";
import { GridSkeleton, HeroSkeleton, PageSkeleton, RowSkeleton } from "@/components/skeletons";
import { TitleView } from "@/components/title-view";
import type { Site } from "@/kit/cms";
import { loadTitle } from "@/lib/title-data";
import { BrowseView, loadBrowse, type BrowseKind } from "@/views/browse";
import { HomeView, loadHome } from "@/views/home";
import { LegalView } from "@/views/legal";
import { loadNew, NewView } from "@/views/new";
import { loadSearch, SearchView } from "@/views/search";
import { WatchView } from "@/views/watch";

/** The data of one address. While a new address loads, the old data stays (the same as the server build). */
function useLoad<T>(key: string, load: () => Promise<T>): T | undefined {
  const [found, setFound] = useState<{ value?: T; error?: unknown }>({});
  useEffect(() => {
    let current = true;
    load().then((value) => { if (current) setFound({ value }); }, (error) => { if (current) setFound({ error }); });
    return () => { current = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  if (found.error) throw found.error; // error.tsx
  return found.value;
}

/** The name of the page in the browser tab, after a change of page without a page load. */
export function usePageTitle(text: string | undefined) {
  const { site } = useSite();
  useEffect(() => { if (site && text !== undefined) document.title = text ? `${text} | ${site.name}` : site.name; }, [site, text]);
}

/** The name of the browser tab for a page that is not in this file. */
export function PageTitle({ word }: { word: "account" | "report" }) {
  usePageTitle(useSite().t[word]);
  return null;
}

const params = (search: URLSearchParams) => Object.fromEntries(search) as Record<string, string | undefined>;

export function HomeStatic() {
  const site = useSite().site as Site;
  const data = useLoad("home", () => loadHome(site));
  usePageTitle("");
  if (data) return <HomeView site={site} data={data} />;
  return <><HeroSkeleton /><div className="-mt-[clamp(5rem,12vw,10rem)] flex flex-col gap-8"><RowSkeleton tall /><RowSkeleton /><RowSkeleton /></div></>;
}

export function BrowseStatic({ kind }: { kind: BrowseKind }) {
  const { site, m } = useSite();
  const search = useSearchParams();
  const data = useLoad(`${kind}?${search}`, () => loadBrowse(site as Site, kind, params(search)));
  usePageTitle(kind === "series" ? m.series : m.films);
  return data === undefined ? <PageSkeleton /> : <BrowseView site={site as Site} slug={kind} data={data} />;
}

export function NewStatic() {
  const { site, m } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadNew(site as Site, params(search)));
  usePageTitle(m.newPopular);
  return data ? <NewView site={site as Site} data={data} /> : <GridSkeleton />;
}

export function SearchStatic() {
  const { site, t } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSearch(site as Site, params(search)));
  const q = search.get("q")?.trim();
  usePageTitle(q ? `${t.results} ${q.slice(0, 60)}` : t.search);
  return data ? <SearchView site={site as Site} data={data} /> : <GridSkeleton />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

const TITLE = /^\/title\/([^/]+)/;
/** One page (/title/_) for all the titles: the ID comes from the address in the browser. */
function useTitleId() {
  const path = usePathname();
  const id = path.match(TITLE)?.[1] ?? "";
  return decodeURIComponent(id && id !== "_" ? id : window.location.pathname.match(TITLE)?.[1] ?? "");
}
function useTitle(id: string, season: string | null) {
  const site = useSite().site as Site;
  return useLoad(`${id}/${season ?? ""}`, () =>
    loadTitle(site, id, season).then((found) => ({ id, found }), (e) => (e instanceof CatalogDown ? { id, found: "down" as const } : Promise.reject(e))));
}
function Down() {
  const { site, language } = useSite();
  return <div className="pt-[var(--hdr)]"><h1 className="sr-only" dir="auto">{site?.name}</h1><CatalogDownNote language={language} /></div>;
}

export function TitleStatic() {
  const id = useTitleId();
  const { language } = useSite();
  const data = useTitle(id, useSearchParams().get("season"));
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found && found !== "down" ? found.title.name : undefined);
  if (found === undefined) return <HeroSkeleton />;
  if (found === "down") return <Down />;
  if (!found) notFound();
  return <TitleView {...found} language={language} modal={false} />;
}

export function WatchStatic() {
  const id = useTitleId();
  const { site, t } = useSite();
  const search = useSearchParams();
  const data = useTitle(id, search.get("s"));
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found && found !== "down" ? `${t.watch}: ${found.title.name}` : undefined);
  if (found === undefined) return <div className="fixed inset-0 z-50 bg-black" aria-hidden="true" />;
  if (found === "down") return <Down />;
  if (!found) notFound();
  return <WatchView site={site as Site} id={id} found={found} e={search.get("e") ?? undefined} />;
}

function Dialog({ id }: { id: string }) {
  const { site, t, language } = useSite();
  const data = useTitle(id, null);
  const found = data?.id === id ? data.found : undefined;
  return (
    <ModalFrame labelledBy="title-heading">
      {found === undefined ? <div className="aspect-video min-h-64"><h2 id="title-heading" className="sr-only">{t.loading}</h2><div className="nf-skeleton size-full" aria-hidden="true" /></div>
        : found === "down" ? <><h2 id="title-heading" className="sr-only" dir="auto">{site?.name}</h2><CatalogDownNote language={language} /></>
        : !found ? <h2 id="title-heading" className="px-6 py-24 text-center text-2xl font-bold">{t.lost}</h2>
        : <TitleView {...found} language={language} modal />}
    </ModalFrame>
  );
}

/** A title opens in a dialog over the page, with its own address. A static build has no intercepting routes: a click on
 * a title only changes the address (the page below stays), and the address says which title the dialog shows. */
export function TitleDialog() {
  const path = usePathname();
  const onTitlePage = useSelectedLayoutSegments()[0] === "title";
  const id = onTitlePage ? "" : path.match(/^\/title\/([^/]+)$/)?.[1] ?? "";

  useEffect(() => {
    if (onTitlePage) return;
    const click = (event: MouseEvent) => {
      if (event.defaultPrevented || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      const link = (event.target as Element | null)?.closest?.("a[href]");
      const to = link?.getAttribute("href") ?? "";
      if (!/^\/title\/[^/?#]+$/.test(to) || link?.getAttribute("target")) return;
      event.preventDefault();
      if (to !== window.location.pathname) window.history.pushState(null, "", to);
    };
    document.addEventListener("click", click, true);
    return () => document.removeEventListener("click", click, true);
  }, [onTitlePage]);

  return id ? <Dialog id={decodeURIComponent(id)} /> : null;
}
