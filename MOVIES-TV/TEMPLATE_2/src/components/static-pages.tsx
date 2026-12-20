"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useSite } from "@/components/site-context";
import { PageSkeleton } from "@/components/skeletons";
import type { Site } from "@/kit/cms";
import { countryName, decadeText } from "@/lib/format";
import { myWords } from "@/lib/words";
import { GenreView, loadGenre } from "@/views/genre";
import { HomeView, loadHome } from "@/views/home";
import { LegalView } from "@/views/legal";
import { CountryView, countryCode, DecadeView, decadeStart, FilmsView, loadCountry, loadDecade, loadFilms, loadSeries, SeriesView } from "@/views/lists";
import { loadSearch, SearchView, type SearchParams } from "@/views/search";
import { loadTitle, TitleDown, TitleView } from "@/views/title";
import { loadWatch, WatchView } from "@/views/watch";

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

/** One page (for example /title/_) for all the values: the real value comes from the address in the browser. */
function useRouteValue(first: string) {
  const path = usePathname();
  const pattern = new RegExp(`^/${first}/([^/]+)`);
  const found = path.match(pattern)?.[1] ?? "";
  if (found && found !== "_") return decodeURIComponent(found);
  return typeof window === "undefined" ? "" : decodeURIComponent(window.location.pathname.match(pattern)?.[1] ?? "");
}

export function HomeStatic() {
  const site = useSite().site as Site;
  const data = useLoad("home", () => loadHome(site));
  usePageTitle("");
  return data ? <HomeView site={site} data={data} /> : <PageSkeleton />;
}

export function FilmsStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadFilms(site as Site, params(search)));
  usePageTitle(myWords(language).films);
  return data ? <FilmsView site={site as Site} params={params(search)} data={data} /> : <PageSkeleton />;
}

export function SeriesStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSeries(site as Site, params(search)));
  usePageTitle(myWords(language).series);
  return data ? <SeriesView site={site as Site} params={params(search)} data={data} /> : <PageSkeleton />;
}

export function SearchStatic() {
  const { site, t } = useSite();
  const search = useSearchParams();
  const sp = params(search) as SearchParams;
  const data = useLoad(String(search), () => loadSearch(site as Site, sp));
  const q = search.get("q")?.trim();
  usePageTitle(q ? `${t.results} ${q.slice(0, 60)}` : t.search);
  return data ? <SearchView site={site as Site} sp={sp} data={data} /> : <PageSkeleton />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

export function DecadeStatic() {
  const { site, language } = useSite();
  const year = useRouteValue("decade");
  const search = useSearchParams();
  const data = useLoad(`${year}?${search}`, async () => {
    const from = decadeStart(year);
    return { year, from, browse: from === null ? null : await loadDecade(site as Site, from, params(search)) };
  });
  const found = data?.year === year ? data : undefined;
  usePageTitle(found?.from ? decadeText(found.from, myWords(language)) : undefined);
  if (!found) return <PageSkeleton />;
  if (found.from === null || !found.browse) notFound();
  return <DecadeView site={site as Site} from={found.from} params={params(search)} data={found.browse} />;
}

export function CountryStatic() {
  const { site, language } = useSite();
  const value = useRouteValue("country");
  const search = useSearchParams();
  const data = useLoad(`${value}?${search}`, async () => {
    const code = countryCode(value);
    return { value, code, browse: code ? await loadCountry(site as Site, code, params(search)) : null };
  });
  const found = data?.value === value ? data : undefined;
  usePageTitle(found?.code ? countryName(found.code, language) : undefined);
  if (!found) return <PageSkeleton />;
  if (!found.code || !found.browse) notFound();
  return <CountryView site={site as Site} code={found.code} params={params(search)} data={found.browse} />;
}

export function GenreStatic() {
  const { site } = useSite();
  const id = useRouteValue("genre");
  const search = useSearchParams();
  const data = useLoad(`${id}?${search}`, async () => ({
    id, genre: /^\d{1,6}$/.test(id) ? await loadGenre(site as Site, id, params(search)) : null,
  }));
  const found = data?.id === id ? data : undefined;
  usePageTitle(found?.genre?.name ?? undefined);
  if (!found) return <PageSkeleton />;
  if (!found.genre || (!found.genre.down && !found.genre.name)) notFound();
  return <GenreView site={site as Site} id={id} params={params(search)} data={found.genre} />;
}

function useTitle(id: string, season: string | null) {
  const site = useSite().site as Site;
  return useLoad(`${id}/${season ?? ""}`, () => loadTitle(site, id, season).then((found) => ({ id, found })));
}

export function TitleStatic() {
  const id = useRouteValue("title");
  const { site, language } = useSite();
  const data = useTitle(id, useSearchParams().get("season"));
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found && found !== "down" ? found.title.name : undefined);
  if (found === undefined) return <PageSkeleton />;
  if (found === "down") return <TitleDown site={site as Site} href={`/title/${id}`} />;
  if (!found) notFound();
  return <TitleView data={found} language={language} />;
}

export function WatchStatic() {
  const id = useRouteValue("title");
  const { site, language, t } = useSite();
  const search = useSearchParams();
  const data = useLoad(`${id}/${search.get("season") ?? ""}`, () => loadWatch(site as Site, id, search.get("season")).then((found) => ({ id, found })));
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found && found !== "down" ? `${found.title.name} · ${t.watch}` : undefined);
  if (found === undefined) return <PageSkeleton />;
  if (found === "down") return <TitleDown site={site as Site} href={`/title/${id}/watch`} />;
  if (!found) notFound();
  return <WatchView data={found} language={language} episode={search.get("episode")} workers={(site as Site).proxy_workers ?? []} />;
}
