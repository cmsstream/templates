"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and writes the SEO tags.
import { notFound, usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import ReportForm from "@/app/report/report-form";
import { useSite } from "@/components/site-context";
import { PageSkeleton } from "@/components/skeletons";
import type { Site } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { DirectoryView, loadDirectory, type Kind } from "@/views/directory";
import { EntityView, loadEntity } from "@/views/entity";
import { HomeView, loadHome, type Raw } from "@/views/home";
import { LegalView } from "@/views/legal";
import { loadSearch, SearchView } from "@/views/search";
import { loadTags, TagsView } from "@/views/tags";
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

/** The address as the server build reads it: a key that is there more than one time gives a list. */
function rawOf(search: URLSearchParams): Raw {
  const raw: Raw = {};
  for (const key of new Set(search.keys())) {
    const all = search.getAll(key);
    raw[key] = all.length > 1 ? all : all[0];
  }
  return raw;
}

/** One page (/title/_, /channel/_, /performer/_) for all the values: the ID comes from the address in the browser. */
function useAddressId(first: "title" | "channel" | "performer") {
  const path = usePathname();
  const part = new RegExp(`^/${first}/([^/]+)`);
  const id = path.match(part)?.[1] ?? "";
  return decodeURIComponent(id && id !== "_" ? id : window.location.pathname.match(part)?.[1] ?? "");
}

export function HomeStatic() {
  const { site } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadHome(site as Site, rawOf(search)));
  usePageTitle("");
  return data === undefined ? <PageSkeleton /> : <HomeView site={site as Site} data={data} />;
}

export function SearchStatic() {
  const { site, t } = useSite();
  const search = useSearchParams();
  const data = useLoad(String(search), () => loadSearch(site as Site, rawOf(search)));
  const q = search.get("q")?.trim().slice(0, 120);
  usePageTitle(q ? `${t.results} ${q}` : t.search);
  return data === undefined ? <PageSkeleton /> : <SearchView site={site as Site} data={data} />;
}

export function TagsStatic() {
  const { site, language } = useSite();
  const data = useLoad("tags", () => loadTags(site as Site));
  usePageTitle(myWords(language).tags);
  return data === undefined ? <PageSkeleton /> : <TagsView site={site as Site} data={data} />;
}

export function DirectoryStatic({ kind }: { kind: Kind }) {
  const { site, language } = useSite();
  const search = useSearchParams();
  const data = useLoad(`${kind}?${search}`, () => loadDirectory(site as Site, kind, rawOf(search)));
  const w = myWords(language);
  usePageTitle(kind === "channel" ? w.channels : w.performers);
  return data === undefined ? <PageSkeleton /> : <DirectoryView site={site as Site} data={data} />;
}

export function EntityStatic({ kind }: { kind: Kind }) {
  const { site } = useSite();
  const id = useAddressId(kind);
  const search = useSearchParams();
  const loaded = useLoad(`${kind}/${id}?${search}`, () => loadEntity(site as Site, kind, id, rawOf(search)).then((data) => ({ id, data })));
  const found = loaded?.id === id ? loaded : undefined; // never the data of another ID under this address
  usePageTitle(found?.data ? found.data.entity.name : undefined);
  if (!found) return <PageSkeleton />;
  if (!found.data) notFound();
  return <EntityView site={site as Site} data={found.data} />;
}

export function TitleStatic() {
  const { site } = useSite();
  const id = useAddressId("title");
  const loaded = useLoad(id, () => loadTitle(site as Site, id).then((data) => ({ id, data })));
  const found = loaded?.id === id ? loaded : undefined;
  usePageTitle(found && found.data && found.data !== "down" ? found.data.title.name : undefined);
  if (!found) return <PageSkeleton />;
  if (!found.data) notFound();
  return <TitleView site={site as Site} id={id} data={found.data} />;
}

/** /title/[id]/watch: the player is on the title page. The server build sends a permanent redirect; here the browser does. */
export function WatchStatic() {
  const id = useAddressId("title");
  const router = useRouter();
  useEffect(() => { if (id) router.replace(`/title/${encodeURIComponent(id)}`); }, [id, router]);
  return null;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

/** /report?title=<id>&catalog=<catalog>: the CMS uses both to hide a title. */
export function ReportStatic() {
  const search = useSearchParams();
  return <><PageTitle word="report" /><div className="xv-prose"><ReportForm title={(search.get("title") ?? "").slice(0, 60) || null} catalog={(search.get("catalog") ?? "").slice(0, 30)} /></div></>;
}
