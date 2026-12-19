"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import ReportForm from "@/app/report/report-form";
import { PageSkeleton } from "@/components/cf/skeleton";
import { useSite } from "@/components/site-context";
import type { Site } from "@/kit/cms";
import { issueNumber } from "@/lib/cf";
import { myWords } from "@/lib/words";
import { DirectoryPageView, loadDirectoryPage } from "@/views/directory-page";
import { HomeView, loadHome } from "@/views/home";
import { IssuesView, loadIssues } from "@/views/issues";
import { LegalView } from "@/views/legal";
import { loadPublisher, PublisherView } from "@/views/publisher";
import { loadPublishers, PublishersView } from "@/views/publishers";
import { loadReader, ReaderView } from "@/views/reader";
import { loadSearch, SearchView } from "@/views/search";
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

export function DirectoryStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadDirectoryPage(site as Site, params(search)));
  usePageTitle(myWords(language).directory);
  return data ? <DirectoryPageView site={site as Site} params={params(search)} data={data} /> : <PageSkeleton />;
}

export function IssuesStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadIssues(site as Site, params(search)));
  usePageTitle(myWords(language).newIssues);
  return data ? <IssuesView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function PublishersStatic() {
  const { site, language } = useSite();
  const data = useLoad("publishers", () => loadPublishers(site as Site));
  usePageTitle(myWords(language).publishers);
  return data === undefined ? <PageSkeleton /> : <PublishersView site={site as Site} data={data} />;
}

export function SearchStatic() {
  const { site } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSearch(site as Site, params(search)));
  usePageTitle("");
  return data ? <SearchView site={site as Site} params={params(search)} data={data} /> : <PageSkeleton />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

/** One page (/title/_, /title/_/_, /publisher/_) for all the values: they come from the address in the browser. */
function useParts(pattern: RegExp): string[] {
  const path = usePathname();
  const found = path.match(pattern)?.slice(1) ?? [];
  const parts = found.some((part) => part === "_") || !found.length ? window.location.pathname.match(pattern)?.slice(1) ?? [] : found;
  return parts.map((part) => decodeURIComponent(part ?? ""));
}
const PUBLISHER = /^\/publisher\/([^/]+)/;
const TITLE = /^\/title\/([^/]+)(?:\/([^/]+))?/;

export function PublisherStatic() {
  const [id = ""] = useParts(PUBLISHER);
  const { site } = useSite();
  const search = useSearchParams();
  const data = useLoad(`${id}?${search}`, () => loadPublisher(site as Site, id, params(search)).then((found) => ({ id, found })));
  const shown = data?.id === id ? data : undefined;
  usePageTitle(shown?.found ? shown.found.found.name : undefined);
  if (!shown) return <PageSkeleton />;
  if (!shown.found) notFound();
  return <PublisherView site={site as Site} params={params(search)} data={shown.found} />;
}

export function TitleStatic() {
  const [id = ""] = useParts(TITLE);
  const { site } = useSite();
  const pictures = useSearchParams().get("archive") === "pictures";
  const data = useLoad(id, () => loadTitle(site as Site, id).then((found) => ({ id, found })));
  const shown = data?.id === id ? data : undefined;
  usePageTitle(shown && shown.found && shown.found !== "down" ? shown.found.name : undefined);
  if (!shown) return <PageSkeleton />;
  if (!shown.found) notFound();
  return <TitleView site={site as Site} id={id} data={shown.found} pictures={pictures} />;
}

export function ReaderStatic() {
  const [id = "", unit = ""] = useParts(TITLE);
  const { site } = useSite();
  const data = useLoad(`${id}/${unit}`, () => loadReader(site as Site, id, unit).then((found) => ({ id, unit, found })));
  // Another issue of the same series: the old issue stays until the new one is there (the same as the server build).
  const shown = data?.id === id ? data : undefined;
  usePageTitle(shown && shown.found && shown.found !== "down" ? `${shown.found.series.name} ${issueNumber(shown.found.one.number)}`.trim() : undefined);
  if (!shown) return <PageSkeleton />;
  if (!shown.found) notFound();
  return <ReaderView site={site as Site} id={id} unit={unit} data={shown.found} />;
}

/** /report?title=<id>&catalog=<catalog>: the title of the report comes from the address in the browser. */
export function ReportStatic() {
  const search = useSearchParams();
  return (
    <div className="cf-panel cf-narrow">
      <ReportForm title={(search.get("title") ?? "").slice(0, 60) || null} catalog={(search.get("catalog") ?? "").slice(0, 30)} />
    </div>
  );
}
