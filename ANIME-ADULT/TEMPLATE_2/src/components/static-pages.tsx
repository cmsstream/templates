"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_anilist, /_catalog/...) and writes the SEO tags.
import { notFound, usePathname, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import PageSkeleton from "@/app/loading"; // the same boxes as the loading state of the server build
import { useSite } from "@/components/site-context";
import type { Site } from "@/kit/cms";
import { paramsFromSearch } from "@/lib/params";
import { fill, myWords } from "@/lib/words";
import { BrowseView, genreFrame, loadGenre, loadYear, yearFrame, yearFrom } from "@/views/browse";
import { EpisodeView, loadEpisode } from "@/views/episode";
import { GenresView, loadGenres } from "@/views/genres";
import { HomeView, loadHome } from "@/views/home";
import { LegalView } from "@/views/legal";
import { loadSearch, SearchView } from "@/views/search";
import { loadSeries, SeriesView } from "@/views/series";
import { loadTitle, TitleView } from "@/views/title";
import { YearsView } from "@/views/years";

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

const PATTERN = { title: /^\/title\/([^/]+)(?:\/([^/]+))?/, genre: /^\/genre\/([^/]+)/, year: /^\/year\/([^/]+)/ };
/** One page for all the values (/title/_, /genre/_ ...): the real values come from the address in the browser. */
function useValues(kind: keyof typeof PATTERN): string[] | null {
  const path = usePathname();
  const found = path.match(PATTERN[kind]);
  const real = found && found[1] !== "_" ? found : window.location.pathname.match(PATTERN[kind]);
  try {
    return real ? real.slice(1).map((part) => decodeURIComponent(part ?? "")) : null;
  } catch {
    return null; // a broken %-code is not a value: the page says 404
  }
}

export { PageSkeleton };

export function HomeStatic() {
  const site = useSite().site as Site;
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadHome(site, paramsFromSearch(search)));
  usePageTitle("");
  return data ? <HomeView site={site} data={data} /> : <PageSkeleton />;
}

export function SeriesStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSeries(site as Site, paramsFromSearch(search)));
  usePageTitle(myWords(language).seriesList);
  return data ? <SeriesView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function GenresStatic() {
  const { site, t } = useSite();
  const data = useLoad("genres", () => loadGenres(site as Site));
  usePageTitle(t.genres);
  return data === undefined ? <PageSkeleton /> : <GenresView site={site as Site} known={data} />;
}

export function GenreStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const name = (useValues("genre")?.[0] ?? "").slice(0, 60);
  const data = useLoad(`${name}?${search}`, () =>
    loadGenre(site as Site, name, paramsFromSearch(search)).then((found) => ({ name, found })));
  const found = data?.name === name ? data.found : undefined; // never the genre A under the address of the genre B
  usePageTitle(name ? fill(myWords(language).inGenre, { name }) : undefined);
  if (!name || found === null) notFound();
  if (!found) return <PageSkeleton />;
  return <BrowseView site={site as Site} data={found} {...genreFrame(site as Site, name)} />;
}

export function YearsStatic() {
  const { site, language } = useSite();
  usePageTitle(myWords(language).years);
  return <YearsView site={site as Site} />;
}

export function YearStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const year = yearFrom(useValues("year")?.[0] ?? "");
  const data = useLoad(`${year}?${search}`, () =>
    (year ? loadYear(site as Site, year, paramsFromSearch(search)) : Promise.resolve(null)).then((found) => ({ year, found })));
  const found = data?.year === year ? data.found : undefined;
  usePageTitle(year ? fill(myWords(language).releasedIn, { year }) : undefined);
  if (!year) notFound();
  if (!found) return <PageSkeleton />;
  return <BrowseView site={site as Site} data={found} {...yearFrame(site as Site, year)} />;
}

export function SearchStatic() {
  const { site, t } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSearch(site as Site, paramsFromSearch(search)));
  const q = search.get("q")?.trim();
  usePageTitle(q ? `${t.results} ${q.slice(0, 60)}` : t.search);
  return data ? <SearchView site={site as Site} data={data} /> : <PageSkeleton />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

export function TitleStatic() {
  const { site } = useSite();
  const search = useSearchParams();
  const id = useValues("title")?.[0] ?? "";
  const data = useLoad(id, () => loadTitle(site as Site, id).then((found) => ({ id, found })));
  const found = data?.id === id ? data.found : undefined; // never the title A under the address of the title B
  usePageTitle(found && found !== "down" ? found.name : undefined);
  if (found === undefined) return <PageSkeleton />;
  if (!found) notFound();
  return <TitleView site={site as Site} id={id} data={found} all={search.get("all") === "1"} />;
}

export function EpisodeStatic() {
  const { site, t } = useSite();
  const [id, unit] = useValues("title") ?? ["", ""];
  const data = useLoad(`${id}/${unit}`, () => loadEpisode(site as Site, id, unit).then((found) => ({ id, unit, found })));
  const found = data?.id === id && data.unit === unit ? data.found : undefined;
  usePageTitle(found && found !== "down" ? `${found.name} · ${t.episode} ${unit}` : undefined);
  if (found === undefined) return <PageSkeleton />;
  if (!found) notFound();
  return <EpisodeView site={site as Site} id={id} unit={unit} data={found} />;
}
