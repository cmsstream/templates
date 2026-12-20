"use client";
// Static build (ADR-002): the pages load their data in the browser, with the same code and the same views as the server
// build. The Worker of Cloudflare adds the catalog keys (/_catalog/...) and the AniList cache (/_anilist), and writes the SEO tags.
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import Loading from "@/app/loading";
import { list, pathOf } from "@/catalog";
import { useSite } from "@/components/site-context";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { VIEW_COOKIE, type Raw } from "@/lib/gallery";
import { myWords } from "@/lib/words";
import { GalleryView, loadGallery, type GalleryKind } from "@/views/gallery";
import { LegalView } from "@/views/legal";
import { ReaderView, loadPages, loadReader } from "@/views/reader";
import { TagsView, loadTags } from "@/views/tags";
import { TitleView, loadTitle } from "@/views/title";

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

/** The address as the server page gets it: a value that comes two times (the genres) is a list. */
function rawOf(search: URLSearchParams): Raw {
  const raw: Raw = {};
  for (const name of new Set(search.keys())) {
    const all = search.getAll(name);
    raw[name] = all.length === 1 ? all[0] : all;
  }
  return raw;
}

/** The saved display mode: the same cookie and the same rules as the server (cookies().get). */
function savedView(): string | undefined {
  if (typeof document === "undefined") return undefined;
  const found = document.cookie.split("; ").find((part) => part.startsWith(`${VIEW_COOKIE}=`));
  if (!found) return undefined;
  const value = found.slice(VIEW_COOKIE.length + 1);
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

/** The forms of the gallery (search box, jump to page) are GET forms. Here they change the address without a page load;
 * the address is the same as the one that the form makes. */
function useSoftForms() {
  const router = useRouter();
  useEffect(() => {
    const submit = (event: SubmitEvent) => {
      const form = event.target as HTMLFormElement | null;
      const action = form?.getAttribute("action") ?? "";
      if (event.defaultPrevented || !form || form.method !== "get" || !["/", "/search", "/popular", "/newest"].includes(action)) return;
      event.preventDefault();
      const text = new URLSearchParams(new FormData(form) as unknown as Record<string, string>).toString();
      router.push(text ? `${action}?${text}` : action);
    };
    document.addEventListener("submit", submit, true);
    return () => document.removeEventListener("submit", submit, true);
  }, [router]);
}

/** The words of generateMetadata of each gallery page. */
function galleryTitle(kind: GalleryKind, site: Site, raw: Raw) {
  const m = myWords(site.language);
  if (kind === "popular") return m.popularHeading;
  if (kind === "newest") return m.newestHeading;
  if (kind === "home") return "";
  const q = raw.q;
  const word = wordsFor(site.language).search;
  return typeof q === "string" && q ? `${word}: ${q.slice(0, 60)}` : word;
}

export function GalleryStatic({ kind }: { kind: GalleryKind }) {
  const site = useSite().site as Site;
  const search = useSearchParams();
  const { mode, ...raw } = rawOf(search);
  const key = `${kind}?${rawKey(raw)}`;
  const loaded = useLoad(key, () => loadGallery(site, kind, raw).then((data) => ({ key, raw, data })));
  useSoftForms();
  usePageTitle(loaded ? galleryTitle(kind, site, loaded.raw) : undefined);
  if (!loaded) return <Loading />;
  // The display mode is not part of the data: a new mode shows at once. Another address builds the view again (the switches start new).
  return <GalleryView key={loaded.key} site={site} kind={kind} raw={mode === undefined ? loaded.raw : { ...loaded.raw, mode }} savedView={savedView()} data={loaded.data} />;
}
const rawKey = (raw: Raw) => JSON.stringify(Object.entries(raw).sort(([a], [b]) => (a < b ? -1 : 1)));

export function TagsStatic() {
  const site = useSite().site as Site;
  const data = useLoad("tags", () => loadTags(site).then((value) => ({ value })));
  usePageTitle(myWords(site.language).tagsHeading);
  return data ? <TagsView site={site} data={data.value} /> : <Loading />;
}

export function LegalStatic() {
  const { site, t } = useSite();
  usePageTitle(t.legal);
  return <LegalView site={site as Site} />;
}

const TITLE = /^\/title\/([^/]+)(?:\/([^/]+))?/;
/** One page (/title/_ and /title/_/_) for all the titles: the IDs come from the address in the browser. */
function useTitleIds() {
  const path = usePathname();
  const first = path.match(TITLE);
  const real = first?.[1] === "_" || first?.[2] === "_" ? window.location.pathname.match(TITLE) : first;
  const decode = (text?: string) => { try { return decodeURIComponent(text ?? ""); } catch { return text ?? ""; } };
  return { id: decode(real?.[1]), unit: real?.[2] ?? "" };
}

export function TitleStatic() {
  const { id } = useTitleIds();
  const site = useSite().site as Site;
  const search = useSearchParams();
  const data = useLoad(id, () => loadTitle(site, id).then((found) => ({ id, found })));
  const found = data?.id === id ? data.found : undefined;
  usePageTitle(found && found !== "down" ? found.title.name : undefined);
  if (found === undefined) return <Loading />;
  return <TitleView site={site} id={id} data={found} cp={search.get("cp") ?? undefined} co={search.get("co") ?? undefined} />;
}

export function ReaderStatic() {
  const { id, unit } = useTitleIds();
  const site = useSite().site as Site;
  const data = useLoad(id, () => loadReader(site, id).then((found) => ({ id, found })));
  const found = data?.id === id ? data.found : undefined;
  const key = `${id}/${unit}/${found !== undefined}`; // the pictures only after the title passed the checks
  const pictures = useLoad(key, async () => ({ key, value: await loadPages(site, id, unit, found ?? null) }));
  const word = myWords(site.language).chapterWord;
  usePageTitle(found && found !== "down" ? `${found.name} — ${word} ${decodeURIComponent(unit)}` : undefined);
  if (found === undefined || pictures?.key !== key) return <Loading />; // never the pictures of another chapter
  return <ReaderView site={site} id={id} unit={unit} data={found} pages={pictures.value} />;
}

/** /random: the same choice as the route of the server build (a page 1 to 8 of the popular list, 50 each), then the address changes. */
export function RandomStatic() {
  const router = useRouter();
  const site = useSite().site as Site;
  useEffect(() => {
    let current = true;
    (async () => {
      let target = "/";
      try {
        const page = await list(site, { sort: "popular", perPage: 50, page: 1 + Math.floor(Math.random() * 8) });
        const pick = page.items[Math.floor(Math.random() * page.items.length)];
        if (pick) target = pathOf(pick);
      } catch {
        // the catalog does not answer: the front page opens
      }
      if (current) router.replace(target);
    })();
    return () => { current = false; };
  }, [site, router]);
  return <div aria-busy="true" />;
}
