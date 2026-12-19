"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSite } from "@/components/site-context";
import { useWords } from "@/components/use-words";
import { PageSkeleton } from "@/components/skeletons";
import type { Site } from "@/kit/cms";
import { HomeView, loadHome } from "@/views/home";
import { LegalView } from "@/views/legal";
import { loadPublisher, PublisherView } from "@/views/publisher";
import { loadPublishers, PublishersView } from "@/views/publishers";
import { loadBrowse, ResultsPage, type BrowseParams } from "@/views/browse";
import { loadTitle, TitleView } from "@/views/title";
import { loadUnit, UnitView } from "@/views/unit";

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
  return data === undefined ? <PageSkeleton /> : <HomeView site={site} data={data} />;
}

/** /browse and /search: the same result layout. */
export function ResultsStatic({ path }: { path: "/browse" | "/search" }) {
  const { site } = useSite();
  const { t, w } = useWords();
  const search = useSearchParams();
  const data = useLoad(`${path}?${search}`, () => loadBrowse(site as Site, params(search)));
  usePageTitle(path === "/search" ? t.search : w.series);
  return data === undefined ? <PageSkeleton /> : <ResultsPage site={site as Site} path={path} params={params(search)} data={data} />;
}

export function PublishersStatic() {
  const { site } = useSite();
  const { w } = useWords();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadPublishers(site as Site, params(search)));
  usePageTitle(w.publishers);
  return data === undefined ? <PageSkeleton /> : <PublishersView site={site as Site} data={data} />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

const ADDRESS = /^\/(?:title|publisher)\/([^/]+)(?:\/([^/]+))?/;
/** One page (/title/_) for all the series: the IDs come from the address in the browser. */
function useAddress(): [string, string] {
  const path = usePathname();
  const from = (text: string) => text.match(ADDRESS) ?? [];
  const found = from(path);
  const real = found[1] && found[1] !== "_" ? found : from(window.location.pathname);
  return [decodeURIComponent(real[1] ?? ""), decodeURIComponent(real[2] ?? "")];
}

export function PublisherStatic() {
  const [id] = useAddress();
  const { site } = useSite();
  const search = useSearchParams();
  const loaded = useLoad(`${id}?${search}`, () => loadPublisher(site as Site, id, params(search)).then((data) => ({ id, data })));
  const found = loaded?.id === id ? loaded : undefined;
  usePageTitle(found?.data ? found.data.profile.name || undefined : undefined);
  if (found === undefined) return <PageSkeleton />;
  if (!found.data) notFound();
  return <PublisherView site={site as Site} id={id} data={found.data} />;
}

export function TitleStatic() {
  const [id] = useAddress();
  const { site } = useSite();
  const loaded = useLoad(id, () => loadTitle(site as Site, id).then((title) => ({ id, title })));
  const found = loaded?.id === id ? loaded : undefined;
  usePageTitle(found && found.title && found.title !== "down" ? found.title.name : undefined);
  if (found === undefined) return <PageSkeleton />;
  if (!found.title) notFound();
  return <TitleView site={site as Site} id={id} title={found.title} />;
}

export function UnitStatic() {
  const [id, unit] = useAddress();
  const { site } = useSite();
  const loaded = useLoad(`${id}/${unit}`, () => loadUnit(site as Site, id, unit).then((data) => ({ id, unit, data })));
  const found = loaded?.id === id && loaded.unit === unit ? loaded : undefined;
  const row = found && found.data && found.data !== "down" ? found.data.title.units.find((u) => u.id === unit) : undefined;
  usePageTitle(found && found.data && found.data !== "down" ? `${found.data.title.name}${row ? ` #${row.number}` : ""}` : undefined);
  if (found === undefined) return <PageSkeleton />;
  if (!found.data) notFound();
  return <UnitView site={site as Site} id={id} unit={unit} data={found.data} />;
}
