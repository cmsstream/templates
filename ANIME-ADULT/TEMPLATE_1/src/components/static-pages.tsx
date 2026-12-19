"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...), answers AniList (/_anilist) and writes the SEO tags.
// The age gate and the safety rule (catalog/safety.ts) are the same code as in the server build.
import { notFound, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import Loading from "@/app/loading";
import { list, pathOf } from "@/catalog";
import { useSite } from "@/components/site-context";
import { Watch } from "@/components/watch";
import type { Site } from "@/kit/cms";
import { labelsFor } from "@/lib/labels";
import type { RawParams } from "@/lib/params";
import { BrowseView, loadBrowse } from "@/views/browse";
import { HomeView, loadHome } from "@/views/home";
import { LegalView } from "@/views/legal";
import { loadSearch, SearchView } from "@/views/search";
import { loadTags, TagsView } from "@/views/tags";
import { loadWatch, WatchDown } from "@/views/watch";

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

/** The filters of the address, as the server page gets them: one value is a text, a repeated name is a list. */
function rawParams(search: URLSearchParams): RawParams {
  const raw: RawParams = {};
  for (const key of new Set(search.keys())) {
    const all = search.getAll(key);
    raw[key] = all.length > 1 ? all : all[0];
  }
  return raw;
}

export function HomeStatic() {
  const site = useSite().site as Site;
  const data = useLoad("home", () => loadHome(site));
  usePageTitle("");
  return data ? <HomeView site={site} data={data} /> : <Loading />;
}

export function BrowseStatic() {
  const { site, w } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadBrowse(site as Site, rawParams(search)));
  usePageTitle(w.browse);
  return data ? <BrowseView site={site as Site} data={data} /> : <Loading />;
}

export function SearchStatic() {
  const { site, t } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSearch(site as Site, rawParams(search)));
  usePageTitle(t.search);
  return data ? <SearchView site={site as Site} data={data} /> : <Loading />;
}

export function TagsStatic() {
  const { site, w } = useSite();
  const data = useLoad("tags", () => loadTags(site as Site).then((facets) => ({ facets })));
  usePageTitle(w.tags);
  return data ? <TagsView site={site as Site} facets={data.facets} /> : <Loading />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

/** /random: the same choice as the server page (a random page of the popular list, then a random title of it). */
export function RandomStatic() {
  const site = useSite().site as Site;
  const router = useRouter();
  const started = useRef(false);
  useEffect(() => {
    if (started.current) return;
    started.current = true;
    list(site, { sort: "popular", page: 1 + Math.floor(Math.random() * 6), perPage: 30 }).catch(() => null).then((page) => {
      const pick = page?.items[Math.floor(Math.random() * page.items.length)];
      // The visitor can leave before the answer comes: then stay where they are.
      if (window.location.pathname === "/random") router.replace(pick ? pathOf(pick) : "/browse");
    });
  }, [site, router]);
  return <Loading />;
}

const TITLE = /^\/title\/([^/]+)(?:\/([^/]+))?/;
/** One page (/title/_ and /title/_/_) for all the titles and episodes: the values come from the address in the browser. */
function useTitleParts() {
  const path = usePathname();
  let found = path.match(TITLE);
  if (!found || found[1] === "_" || found[2] === "_") found = window.location.pathname.match(TITLE) ?? found;
  return { id: decodeURIComponent(found?.[1] ?? ""), unit: decodeURIComponent(found?.[2] ?? "") };
}
function useDetails(id: string) {
  const site = useSite().site as Site;
  return useLoad(id, () => loadWatch(site, id).then((found) => ({ id, found })));
}

export function TitleStatic() {
  const { id } = useTitleParts();
  const site = useSite().site as Site;
  const data = useDetails(id);
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found && found !== "down" ? found.name : undefined);
  if (found === undefined) return <Loading />;
  const labels = labelsFor(site);
  if (found === "down") return <WatchDown labels={labels} to={`/title/${encodeURIComponent(id)}`} />;
  if (!found) notFound();
  return <Watch title={found} labels={labels} />;
}

export function UnitStatic() {
  const { id, unit } = useTitleParts();
  const { t } = useSite();
  const site = useSite().site as Site;
  const data = useDetails(id);
  const found = data?.id === id ? data.found : undefined;
  const current = found && found !== "down" ? found.units.find((u) => u.id === unit) : undefined;
  usePageTitle(found && found !== "down" && current ? `${found.name} – ${t.episode} ${unit}` : undefined);
  if (found === undefined) return <Loading />;
  const labels = labelsFor(site);
  if (found === "down") return <WatchDown labels={labels} to={`/title/${encodeURIComponent(id)}/${encodeURIComponent(unit)}`} />;
  if (!found || !current) notFound();
  return <Watch title={found} unit={current} labels={labels} />;
}
