"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
// The safety rules (catalog/safety.ts and permitted() in catalog/adultembed.ts) run here too: the same catalog code.
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useSite } from "@/components/site-context";
import { PageSkeleton } from "@/components/skeletons";
import type { Site } from "@/kit/cms";
import type { SP } from "@/lib/params";
import { parseBrowse } from "@/lib/params";
import { useT } from "@/lib/use-t";
import { CategoriesView, loadCategories } from "@/views/categories";
import { DirectoryView, loadDirectoryPage } from "@/views/directory";
import { EntityView, loadEntity } from "@/views/entity";
import { HomeView, loadHome } from "@/views/home";
import { LegalView } from "@/views/legal";
import { loadSearch, SearchView } from "@/views/search";
import { loadTitle, TitleDown, TitleView } from "@/views/title";
import { loadVideos, VideosView } from "@/views/videos";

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

/** The filters of the address, as the server gives them: a key that comes more than one time is a list (?tag=1&tag=2). */
function spOf(search: URLSearchParams): SP {
  const sp: SP = {};
  for (const key of new Set(search.keys())) {
    const all = search.getAll(key);
    sp[key] = all.length > 1 ? all : all[0];
  }
  return sp;
}

/** The data of a page with filters in the address. The filters stay with the data, so that the page never mixes two addresses. */
function useListLoad<T>(name: string, load: (sp: SP) => Promise<T>) {
  const search = useSearchParams();
  const text = String(search);
  const sp = useMemo(() => spOf(new URLSearchParams(text)), [text]);
  return useLoad(`${name}?${text}`, () => load(sp).then((data) => ({ sp, data })));
}

export function HomeStatic() {
  const site = useSite().site as Site;
  const data = useLoad("home", () => loadHome(site));
  usePageTitle("");
  return data ? <HomeView site={site} data={data} /> : <PageSkeleton />;
}

export function VideosStatic() {
  const site = useSite().site as Site;
  const { t } = useT();
  const found = useListLoad("videos", (sp) => loadVideos(site, sp));
  usePageTitle(t.videos);
  return found ? <VideosView site={site} sp={found.sp} data={found.data} /> : <PageSkeleton />;
}

export function CategoriesStatic() {
  const site = useSite().site as Site;
  const { t } = useT();
  const found = useLoad("categories", () => loadCategories(site).then((fac) => ({ fac })));
  usePageTitle(t.categories);
  return found ? <CategoriesView site={site} fac={found.fac} /> : <PageSkeleton />;
}

export function DirectoryStatic({ kind }: { kind: "channels" | "performers" }) {
  const site = useSite().site as Site;
  const { t } = useT();
  const found = useListLoad(kind, (sp) => loadDirectoryPage(kind, sp));
  usePageTitle(t[kind]);
  return found ? <DirectoryView kind={kind} site={site} sp={found.sp} found={found.data} /> : <PageSkeleton />;
}

export function SearchStatic() {
  const site = useSite().site as Site;
  const { t } = useT();
  const found = useListLoad("search", (sp) => loadSearch(site, sp));
  const q = found ? parseBrowse(found.sp).q : undefined;
  usePageTitle(q === undefined ? undefined : q ? `${t.results} “${q}”` : t.search);
  return found ? <SearchView site={site} sp={found.sp} data={found.data} /> : <PageSkeleton />;
}

export function LegalStatic() {
  const site = useSite().site as Site;
  const { t } = useT();
  usePageTitle(t.legal);
  return <LegalView site={site} />;
}

/** One page (/title/_, /channel/_, /performer/_) for all the values: the ID comes from the address in the browser. */
function useIdOf(first: "title" | "channel" | "performer") {
  const path = usePathname();
  const part = new RegExp(`^/${first}/([^/]+)`);
  const id = path.match(part)?.[1] ?? "";
  return decodeURIComponent(id && id !== "_" ? id : window.location.pathname.match(part)?.[1] ?? "");
}

export function EntityStatic({ kind }: { kind: "channel" | "performer" }) {
  const site = useSite().site as Site;
  const id = useIdOf(kind);
  const search = useSearchParams();
  const text = String(search);
  const sp = useMemo(() => spOf(new URLSearchParams(text)), [text]);
  const loaded = useLoad(`${id}?${text}`, () => loadEntity(kind, site, id, sp).then((data) => ({ id, sp, data })));
  const found = loaded?.id === id ? loaded : undefined; // never the data of another address
  usePageTitle(found === undefined ? undefined : found.data && !found.data.down ? found.data.found.name : "");
  if (found === undefined) return <PageSkeleton />;
  if (!found.data) notFound();
  return <EntityView kind={kind} site={site} sp={found.sp} data={found.data} />;
}

export function TitleStatic() {
  const site = useSite().site as Site;
  const id = useIdOf("title");
  const loaded = useLoad(id, () => loadTitle(site, id).then((found) => ({ id, found })));
  const found = loaded?.id === id ? loaded.found : undefined; // never the title of another address
  usePageTitle(found === undefined ? undefined : found && found !== "down" ? found.title.name : "");
  if (found === undefined) return <PageSkeleton />;
  if (found === "down") return <TitleDown site={site} id={id} />;
  if (!found) notFound();
  return <TitleView site={site} data={found} />;
}
