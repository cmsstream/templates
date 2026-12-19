"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
import { notFound, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Loading from "@/app/loading";
import { list } from "@/catalog";
import { useSite } from "@/components/site-context";
import type { Site } from "@/kit/cms";
import { hrefOf, type Params } from "@/lib/search-query";
import { myWords } from "@/lib/words";
import { BROWSE, BrowseView, loadBrowse, type BrowseKind } from "@/views/browse";
import { HomeView, loadHome } from "@/views/home";
import { LegalView } from "@/views/legal";
import { loadReader, ReaderDown, ReaderView } from "@/views/reader";
import { loadSearch, SearchView } from "@/views/search";
import { loadTitle, TitleDown, TitleView } from "@/views/title";
import ReportForm from "@/app/report/report-form";
import { MyList } from "@/app/me/my-list";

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

/** The address as the pages of the server build read it: one value, or a list for a key that comes more than once. */
function paramsOf(search: URLSearchParams): Params {
  const found: Params = {};
  for (const key of new Set(search.keys())) {
    const all = search.getAll(key);
    found[key] = all.length > 1 ? all : all[0];
  }
  return found;
}

export function HomeStatic() {
  const site = useSite().site as Site;
  const data = useLoad("home", () => loadHome(site));
  usePageTitle("");
  return data ? <HomeView site={site} data={data} /> : <Loading />;
}

export function BrowseStatic({ kind }: { kind: BrowseKind }) {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(`${kind}?${search}`, () => loadBrowse(site as Site, kind, paramsOf(search)));
  usePageTitle(BROWSE[kind].heading(myWords(language)));
  return data ? <BrowseView site={site as Site} kind={kind} data={data} /> : <Loading />;
}

export function SearchStatic() {
  const { site, t, language } = useSite();
  const router = useRouter();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSearch(site as Site, paramsOf(search)));
  const q = search.get("q");
  usePageTitle(q ? `${t.results} ${q.slice(0, 60)}` : myWords(language).advancedSearch);
  if (!data) return <Loading />;
  // The filter form is a plain GET form (it works without JavaScript). Here it changes the address without a page load.
  const submit = (event: React.FormEvent<HTMLDivElement>) => {
    const form = event.target as HTMLFormElement;
    if (form.getAttribute("action") !== "/search") return;
    event.preventDefault();
    const next = new URLSearchParams();
    for (const [name, value] of new FormData(form)) if (typeof value === "string" && value) next.append(name, value);
    const text = next.toString();
    router.push(text ? `/search?${text}` : "/search");
  };
  // key: the form and the tag buttons start again from the address (a new filter, Reset, Back).
  return <div className="contents" onSubmit={submit}><SearchView key={hrefOf("/search", data.state)} site={site as Site} data={data} /></div>;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

export function MeStatic() {
  return <><PageTitle word="account" /><MyList /></>;
}

export function ReportStatic() {
  const search = useSearchParams();
  return <><PageTitle word="report" /><ReportForm title={(search.get("title") ?? "").slice(0, 60) || null} catalog={(search.get("catalog") ?? "").slice(0, 30)} /></>;
}

const TITLE = /^\/title\/([^/]+)(?:\/([^/]+))?/;
/** One page (/title/_ and /title/_/_) for all the titles: the ID and the chapter come from the address in the browser. */
function useAddress() {
  const path = usePathname();
  const shown = path.match(TITLE);
  const found = shown?.[1] && shown[1] !== "_" ? shown : window.location.pathname.match(TITLE);
  return { id: decodeURIComponent(found?.[1] ?? ""), unit: decodeURIComponent(found?.[2] ?? "") };
}

export function TitleStatic() {
  const { id } = useAddress();
  const search = useSearchParams();
  const site = useSite().site as Site;
  const data = useLoad(id, () => loadTitle(site, id).then((found) => ({ id, found })));
  // Never the old title under the address of a new one.
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found && found !== "down" ? found.name : undefined);
  if (found === undefined) return <Loading />;
  if (found === "down") return <TitleDown site={site} href={`/title/${id}`} />;
  if (!found) notFound();
  return <TitleView site={site} title={found} tab={search.get("tab") ?? undefined} order={search.get("order") ?? undefined} />;
}

export function ReaderStatic() {
  const { id, unit } = useAddress();
  const { site, language } = useSite();
  const data = useLoad(`${id}/${unit}`, () => loadReader(site as Site, id, unit).then((found) => ({ key: `${id}/${unit}`, found })));
  const found = data?.key === `${id}/${unit}` ? data.found : undefined;
  usePageTitle(found && found !== "down" ? `${found.title.name} - ${myWords(language).chShort} ${unit}` : undefined);
  if (found === undefined) return <Loading />;
  if (found === "down") return <ReaderDown site={site as Site} href={`/title/${id}/${encodeURIComponent(unit)}`} />;
  if (!found) notFound();
  return <ReaderView found={found} />;
}

/** /random: the same choice as the route of the server build (a random page of the popular list, then a random title).
 * Each visit makes a new choice. */
export function RandomStatic() {
  const { site } = useSite();
  const router = useRouter();
  useEffect(() => {
    if (!site) return;
    let current = true;
    (async () => {
      const page = 1 + Math.floor(Math.random() * 6);
      const found = await list(site, { sort: "popular", page, perPage: 30 }).catch(() => null)
        ?? await list(site, { sort: "popular", page: 1, perPage: 30 }).catch(() => null);
      const items = found?.items ?? [];
      const pick = items[Math.floor(Math.random() * items.length)];
      if (current) router.replace(pick ? `/title/${pick.id}` : "/search");
    })();
    return () => { current = false; };
  }, [site, router]);
  return <Loading />;
}
