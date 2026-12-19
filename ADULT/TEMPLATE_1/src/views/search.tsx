import Link from "@/components/link";
import { Directory, loadDirectory, type DirectoryData } from "@/components/directory";
import { loadBrowser, VideoBrowser, type BrowserData } from "@/components/video-browser";
import type { Site } from "@/kit/cms";
import { href, parseBrowse, type Kind, type SP } from "@/lib/params";
import { textFor } from "@/lib/words";

/** Videos: the list of the filters. Channels and performers: the directory. */
export async function loadSearch(site: Site, sp: SP): Promise<{ videos: BrowserData } | { directory: DirectoryData }> {
  const b = parseBrowse(sp);
  if (b.type === "videos") return { videos: await loadBrowser(site, b) };
  return { directory: await loadDirectory(b.type, b.q, b.page, "") };
}
export type SearchData = Awaited<ReturnType<typeof loadSearch>>;

export function SearchView({ site, sp, data }: { site: Site; sp: SP; data: SearchData }) {
  const t = textFor(site.language);
  const b = parseBrowse(sp);
  const tabs: { kind: Kind; label: string }[] = [
    { kind: "videos", label: t.videos }, { kind: "channels", label: t.channels }, { kind: "performers", label: t.performers },
  ];
  const kindTitle = b.type === "videos" ? t.videos : b.type === "channels" ? t.channels : t.performers;
  return (
    <>
      <h1 className="mb-3 text-xl font-extrabold md:text-2xl">{b.q ? `${t.results} “${b.q}”` : kindTitle}</h1>
      <nav aria-label={t.searchIn} className="mb-4 flex gap-1 border-b border-border">
        {tabs.map((tab) => (
          <Link
            key={tab.kind} href={href("/search", { q: b.q, type: tab.kind === "videos" ? "" : tab.kind })} aria-current={b.type === tab.kind ? "page" : undefined}
            className={`-mb-px inline-flex min-h-11 items-center border-b-[3px] px-4 text-sm font-extrabold uppercase tracking-wide md:min-h-10 ${b.type === tab.kind ? "border-[var(--brand)] text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"}`}
          >{tab.label}</Link>
        ))}
      </nav>
      {"videos" in data ? (
        <VideoBrowser site={site} base="/search" b={b} data={data.videos} />
      ) : (
        <Directory kind={b.type as "channels" | "performers"} language={site.language} base="/search" q={b.q} letter="" page={b.page} keep={{ type: b.type }} found={data.directory} />
      )}
    </>
  );
}
