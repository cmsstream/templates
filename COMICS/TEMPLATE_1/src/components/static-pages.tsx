"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSite } from "@/components/site-context";
import { ReaderStage } from "@/components/reader-stage";
import { PageSkeleton } from "@/components/skeletons";
import type { Site } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { CharactersView, loadCharacters } from "@/views/characters";
import { ComicsView, loadComics } from "@/views/comics";
import { HomeView, loadHome } from "@/views/home";
import { IssueView, loadIssue } from "@/views/issue";
import { LegalView } from "@/views/legal";
import { loadPublisher, PublisherView } from "@/views/publisher";
import { loadPublishers, PublishersView } from "@/views/publishers";
import { loadSearch, SearchView } from "@/views/search";
import { loadSeries, SeriesView } from "@/views/series";
import { loadTitle, TitleView } from "@/views/title";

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
  return data ? <HomeView site={site} data={data} /> : <PageSkeleton />;
}

export function ComicsStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadComics(site as Site, params(search)));
  usePageTitle(myWords(language).newComics);
  return data ? <ComicsView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function SeriesStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSeries(site as Site, params(search)));
  usePageTitle(myWords(language).allSeries);
  return data ? <SeriesView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function CharactersStatic() {
  const { site, t } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadCharacters(site as Site, params(search)));
  usePageTitle(t.characters);
  return data ? <CharactersView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function PublishersStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadPublishers(site as Site, params(search)));
  usePageTitle(myWords(language).publishers);
  return data ? <PublishersView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function SearchStatic() {
  const { site, t } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSearch(site as Site, params(search)));
  const q = search.get("q");
  usePageTitle(q ? `${t.searchResultsFor} ${q.slice(0, 60)}` : t.search);
  return data ? <SearchView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

/** One page (/publishers/_, /title/_, /title/_/_) for all the values: they come from the address in the browser. */
function useAddress(first: "publishers" | "title"): string[] {
  const path = usePathname();
  const parts = (text: string) => {
    const [, name, ...rest] = text.split("/");
    return name === first ? rest.filter(Boolean).slice(0, first === "title" ? 2 : 1).map((p) => decodeURIComponent(p)) : [];
  };
  const found = parts(path);
  return found.length && found.every((p) => p !== "_") ? found : parts(window.location.pathname);
}

export function PublisherStatic() {
  const { site, language } = useSite();
  const [id = ""] = useAddress("publishers");
  const search = useSearchParams();
  const data = useLoad(`${id}?${search}`, () => loadPublisher(site as Site, id, params(search)).then((found) => ({ id, found })));
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found === undefined ? undefined : found ? found.pub?.name ?? myWords(language).publisher : undefined);
  if (found === undefined) return <PageSkeleton />;
  if (!found) notFound();
  return <PublisherView site={site as Site} data={found} />;
}

export function TitleStatic() {
  const { site } = useSite();
  const [id = ""] = useAddress("title");
  const search = useSearchParams();
  const data = useLoad(id, () => loadTitle(site as Site, id).then((found) => ({ id, found })));
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found && found !== "down" ? found.name : undefined);
  if (found === undefined) return <PageSkeleton />;
  if (!found) notFound();
  return <TitleView site={site as Site} id={id} data={found} params={params(search)} />;
}

export function IssueStatic() {
  const { site, t } = useSite();
  const [id = "", unit = ""] = useAddress("title");
  const read = useSearchParams().get("read") === "1";
  const data = useLoad(`${id}/${unit}`, () => loadIssue(site as Site, id, unit).then((found) => ({ id, unit, found })));
  // Never the old issue under the address of a new one: the data must be of this address.
  const found = data?.id === id && data.unit === unit ? data.found : undefined;
  usePageTitle(found && found !== "down" ? `${found.series.name} #${found.found.number}` : undefined);
  // The reader keeps its frame (and the keys Escape and the close button) while its issue loads.
  if (found === undefined) return read ? <ReaderStage loading pages={[]} title={t.loading} closeHref={`/title/${id}/${unit}`} /> : <PageSkeleton />;
  if (!found) notFound();
  return <IssueView site={site as Site} id={id} unit={unit} data={found} read={read} />;
}
