"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...), answers AniList (/_anilist) and writes the SEO tags.
import { notFound, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { details, list, pages, pathOf, type Details } from "@/catalog";
import { useSite } from "@/components/site-context";
import { WallSkeleton } from "@/components/skeletons";
import type { Site } from "@/kit/cms";
import { fill, myWords } from "@/lib/words";
import { HomeView, loadHome } from "@/views/home";
import { InfoView, loadInfo } from "@/views/info";
import { LegalView } from "@/views/legal";
import { decode, ReaderView, unitIndex } from "@/views/reader";
import { loadSearch, SearchView } from "@/views/search";
import { loadTags, TagsView } from "@/views/tags";
import { TitleView } from "@/views/title";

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
  return data ? <HomeView site={site} data={data} /> : <WallSkeleton />;
}

export function SearchStatic() {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSearch(site as Site, params(search)));
  const w = myWords(language);
  const q = (search.get("q") ?? "").trim();
  usePageTitle(q ? `${w.searchTitle}: ${q.slice(0, 60)}` : w.searchTitle);
  return data ? <SearchView site={site as Site} data={data} /> : <WallSkeleton />;
}

export function TagsStatic() {
  const { site, language } = useSite();
  const sort = useSearchParams().get("sort") ?? undefined;
  const data = useLoad("tags", () => loadTags(site as Site));
  usePageTitle(myWords(language).tags);
  return data === undefined ? <WallSkeleton /> : <TagsView site={site as Site} data={data} sort={sort} />;
}

export function InfoStatic() {
  const { site, language } = useSite();
  const data = useLoad("info", () => loadInfo(site as Site));
  usePageTitle(myWords(language).helpTitle);
  return data === undefined ? <WallSkeleton /> : <InfoView site={site as Site} data={data} />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

const TITLE = /^\/title\/([^/]+)(?:\/([^/]+))?/;
/** One page (/title/_ and /title/_/_) for all the titles: the ID and the chapter come from the address in the browser. */
function usePlace() {
  const path = usePathname();
  const seen = path.match(TITLE);
  const real = seen?.[1] && seen[1] !== "_" ? seen : window.location.pathname.match(TITLE);
  return { id: decode(real?.[1] ?? ""), unit: real?.[2] ?? "" };
}

/** The last titles that were loaded: a chapter or the title page of the same title shows at once, without a skeleton. */
const known = new Map<string, Details | null>();

/** One title. Its ID is in the answer: never show title A under the address of title B. */
function useTitle(id: string) {
  const site = useSite().site as Site;
  const data = useLoad(id, () => details(site, id).then((found) => {
    if (known.size > 20) known.clear();
    known.set(id, found);
    return { id, found };
  }));
  return known.has(id) ? known.get(id) : data?.id === id ? data.found : undefined;
}

export function TitleStatic() {
  const { id } = usePlace();
  const { site } = useSite();
  const found = useTitle(id);
  usePageTitle(found ? found.name : undefined);
  if (found === undefined) return <WallSkeleton />;
  if (!found) notFound();
  return <TitleView site={site as Site} title={found} />;
}

/** The chapter comes from the address, the title stays: a new chapter only loads its pictures. */
export function ReaderStatic() {
  const { id, unit } = usePlace();
  const { site, language } = useSite();
  const found = useTitle(id);
  const key = `${id}/${unit}/${!!found}`; // the pictures only after the title passed the checks
  const pictures = useLoad(key, async () => ({ key, value: found ? await pages(site as Site, id, decode(unit)) : [] }));
  usePageTitle(found ? `${found.name} - ${fill(myWords(language).chapterN, { n: decode(unit) })}` : undefined);
  if (found === undefined) return <WallSkeleton />;
  if (!found || unitIndex(found, unit) < 0) notFound();
  if (pictures?.key !== key) return <WallSkeleton />; // never the pictures of another chapter
  return <ReaderView site={site as Site} title={found} unit={unit} pages={pictures.value} />;
}

/** /random: the same choice as the server (a title of the first pages of the popular list; the home page if the catalog is down). */
export function RandomStatic() {
  const router = useRouter();
  const site = useSite().site as Site;
  useEffect(() => {
    let current = true;
    list(site, { sort: "popular", page: 1 + Math.floor(Math.random() * 30), perPage: 50 })
      .then((page) => page.items[Math.floor(Math.random() * page.items.length)])
      .then((found) => (found ? pathOf(found) : "/"), () => "/")
      .then((target) => { if (current) router.replace(target); });
    return () => { current = false; };
  }, [site, router]);
  return <WallSkeleton />;
}
