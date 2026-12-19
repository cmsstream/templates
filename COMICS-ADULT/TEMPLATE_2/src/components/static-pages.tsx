"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { PageSkeleton } from "@/components/lib/page-skeleton";
import { useSite } from "@/components/site-context";
import type { Site } from "@/kit/cms";
import type { SP } from "@/lib/params";
import { siteWords } from "@/lib/site-words";
import { HomeView, loadHome } from "@/views/home";
import { IssuesView, loadIssues } from "@/views/issues";
import { LegalView } from "@/views/legal";
import { LibraryView, loadLibrary } from "@/views/library";
import { MeView } from "@/views/me";
import { ReportView } from "@/views/report";
import { SearchView } from "@/views/search";
import { loadSeries, SeriesView } from "@/views/series";
import { firstIssuePath, loadTitle, TitleView } from "@/views/title";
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

const params = (search: URLSearchParams): SP => Object.fromEntries(search);
const decode = (text: string) => { try { return decodeURIComponent(text); } catch { return text; } };

/** The values of the address of a page for all values (/title/_, /library/_): the real ones come from the browser. */
function usePathValues(pattern: RegExp): string[] {
  const path = usePathname();
  const first = path.match(pattern);
  const found = first && !first.slice(1).includes("_") ? first : window.location.pathname.match(pattern);
  return (found ?? []).slice(1).map((value) => decode(value ?? ""));
}

export function HomeStatic() {
  const site = useSite().site as Site;
  const data = useLoad("home", () => loadHome(site));
  usePageTitle("");
  return data ? <HomeView site={site} data={data} /> : <PageSkeleton />;
}

export function SeriesStatic() {
  const site = useSite().site as Site;
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSeries(site, params(search)));
  const { w } = siteWords(site);
  usePageTitle(w.allSeries);
  return data ? <SeriesView site={site} data={data} path="/series" heading={w.allSeries} /> : <PageSkeleton />;
}

export function IssuesStatic() {
  const site = useSite().site as Site;
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadIssues(site, params(search)));
  usePageTitle(siteWords(site).w.issues);
  return data ? <IssuesView site={site} data={data} /> : <PageSkeleton />;
}

export function LibraryStatic() {
  const site = useSite().site as Site;
  const [id = ""] = usePathValues(/^\/library\/([^/]+)/);
  const search = useSearchParams();
  const data = useLoad(`${id}?${search}`, () => loadLibrary(site, id, params(search)).then((found) => ({ id, found })));
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found ? found.publisher.name : undefined);
  return data?.id === id ? <LibraryView site={site} data={data.found} /> : <PageSkeleton />;
}

export function SearchStatic() {
  const site = useSite().site as Site;
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSeries(site, params(search)));
  const q = (search.get("q") ?? "").trim().slice(0, 60);
  const { t } = siteWords(site);
  usePageTitle(q ? `${t.searchResultsFor} ${q}` : t.search);
  return data ? <SearchView site={site} sp={params(search)} data={data} /> : <PageSkeleton />;
}

export function TitleStatic() {
  const site = useSite().site as Site;
  const router = useRouter();
  const [id = ""] = usePathValues(/^\/title\/([^/]+)/);
  const search = useSearchParams();
  const data = useLoad(id, () => loadTitle(site, id).then((found) => ({ id, found })));
  const found = data?.id === id ? data.found : undefined;
  // ?read=first: the same redirect as the server page, to the first issue in the reader.
  const target = found && found !== "down" && search.get("read") === "first" ? firstIssuePath(found) : null;
  useEffect(() => { if (target) router.replace(target); }, [target, router]);
  usePageTitle(found && found !== "down" ? found.name : undefined);
  if (found === undefined || target) return <PageSkeleton />;
  return <TitleView site={site} id={id} title={found} sp={params(search)} />;
}

export function UnitStatic() {
  const site = useSite().site as Site;
  const [id = "", unit = ""] = usePathValues(/^\/title\/([^/]+)\/([^/]+)/);
  const search = useSearchParams();
  const data = useLoad(`${id}/${unit}`, () => loadUnit(site, id, unit).then((found) => ({ id, unit, found })));
  const found = data?.id === id && data.unit === unit ? data.found : undefined;
  usePageTitle(found && found !== "down" && found.title && found.data ? `${found.title.name} #${found.data.number}` : undefined);
  if (found === undefined) return <PageSkeleton />;
  return <UnitView site={site} id={id} unit={unit} found={found} sp={params(search)} />;
}

export function MeStatic() {
  const site = useSite().site as Site;
  usePageTitle(siteWords(site).t.account);
  return <MeView site={site} />;
}

export function ReportStatic() {
  const site = useSite().site as Site;
  const search = useSearchParams();
  usePageTitle(siteWords(site).t.report);
  return <ReportView site={site} title={search.get("title") ?? ""} catalog={search.get("catalog") ?? ""} />;
}

export function LegalStatic() {
  const site = useSite().site as Site;
  usePageTitle(siteWords(site).t.legal);
  return <LegalView site={site} />;
}
