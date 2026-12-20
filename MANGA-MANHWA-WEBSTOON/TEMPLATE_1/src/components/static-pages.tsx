"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSite } from "@/components/site-context";
import { PageSkeleton, TitleSkeleton } from "@/components/skeletons";
import { pages } from "@/catalog";
import type { Site } from "@/kit/cms";
import { unitName } from "@/lib/ui";
import { myWords } from "@/lib/words";
import { DailyView, loadDaily } from "@/views/daily";
import { GenresView, loadGenres } from "@/views/genres";
import { HomeView, loadHome } from "@/views/home";
import { LegalView } from "@/views/legal";
import { ReaderView, unitIndex } from "@/views/reader";
import { loadSearch, SearchView } from "@/views/search";
import { loadTitle, TitleDown, TitleView } from "@/views/title";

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
  const search = useSearchParams();
  const data = useLoad(`home?${search}`, () => loadHome(site, search.get("genre") ?? ""));
  usePageTitle("");
  return data === undefined ? <PageSkeleton /> : <HomeView site={site} data={data} />;
}

export function DailyStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadDaily(site as Site, params(search)));
  usePageTitle(myWords(language).discover);
  return data ? <DailyView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function GenresStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadGenres(site as Site, params(search)));
  usePageTitle(myWords(language).genreTabs);
  return data === undefined ? <PageSkeleton /> : <GenresView site={site as Site} data={data} />;
}

export function SearchStatic() {
  const { site, t } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSearch(site as Site, params(search) as Parameters<typeof loadSearch>[1]));
  const q = search.get("q")?.trim();
  usePageTitle(q ? `${t.results} ${q.slice(0, 60)}` : t.search);
  return data ? <SearchView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

const TITLE = /^\/title\/([^/]+)(?:\/([^/]+))?/;
/** One page (/title/_ and /title/_/_) for all the titles: the IDs come from the address in the browser. */
function useAddress() {
  const path = usePathname();
  let found = path.match(TITLE);
  if (!found || found[1] === "_" || found[2] === "_") found = window.location.pathname.match(TITLE) ?? found;
  return { id: decodeURIComponent(found?.[1] ?? ""), unit: found?.[2] ?? "" };
}
/** The title of one ID, with its own ID: a page never shows the data of another title under its address. */
function useTitleData(id: string) {
  const site = useSite().site as Site;
  const data = useLoad(id, () => loadTitle(site, id).then((found) => ({ id, found })));
  return data?.id === id ? data.found : undefined;
}

export function TitleStatic() {
  const { id } = useAddress();
  const site = useSite().site as Site;
  const search = useSearchParams();
  const found = useTitleData(id);
  usePageTitle(found && found !== "down" ? found.name : undefined);
  if (found === undefined) return <TitleSkeleton />;
  if (found === "down") return <TitleDown site={site} retry={`/title/${id}`} />;
  if (!found) notFound();
  return <TitleView site={site} title={found} order={search.get("order") ?? undefined} page={search.get("page") ?? undefined} />;
}

/** The episode comes from the address, the title data stays: the next episode needs no new request. */
export function ReaderStatic() {
  const { id, unit } = useAddress();
  const { site, language } = useSite();
  const found = useTitleData(id);
  const at = found && found !== "down" ? unitIndex(found, unit) : -1;
  const current = found && found !== "down" && at >= 0 ? found.units.find((u) => u.id === decodeURIComponent(unit)) : undefined;
  const key = `${id}/${unit}`;
  const pictures = useLoad(key, () => pages(site as Site, id, decodeURIComponent(unit)).then((value) => ({ key, value })));
  usePageTitle(found && found !== "down" && current ? `${found.name} · ${unitName(myWords(language), current)}` : undefined);
  if (found === undefined) return <TitleSkeleton />;
  if (found === "down") return <TitleDown site={site as Site} retry={`/title/${id}/${unit}`} />;
  if (!found || at < 0) notFound();
  if (pictures?.key !== key) return <TitleSkeleton />; // never the pictures of another episode
  return <ReaderView site={site as Site} title={found} raw={unit} pages={pictures.value} />;
}
