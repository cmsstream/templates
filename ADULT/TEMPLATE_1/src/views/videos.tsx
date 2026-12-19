import { loadBrowser, VideoBrowser, type BrowserData } from "@/components/video-browser";
import type { Site } from "@/kit/cms";
import { parseBrowse, type SP } from "@/lib/params";
import { textFor } from "@/lib/words";

export const loadVideos = (site: Site, sp: SP) => loadBrowser(site, parseBrowse(sp));

export function VideosView({ site, sp, data }: { site: Site; sp: SP; data: BrowserData }) {
  const b = parseBrowse(sp);
  return (
    <>
      <h1 className="mb-3 text-xl font-extrabold md:text-2xl">{textFor(site.language).videos}</h1>
      <VideoBrowser site={site} base="/videos" b={b} data={data} />
    </>
  );
}
