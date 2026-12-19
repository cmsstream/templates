import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { DirectoryView, loadDirectory, type DirectoryData, type DirParams } from "./directory";

export const loadSearch = (site: Site, params: DirParams) => loadDirectory(site, params);

export function SearchView({ site, params, data }: { site: Site; params: DirParams; data: DirectoryData }) {
  const t = wordsFor(site.language);
  const q = (params.q ?? "").trim().slice(0, 80);
  return (
    <div className="cf-stack">
      <header className="cf-pagehead"><h1>{q ? <>{t.results} <q>{q}</q></> : t.search}</h1></header>
      <DirectoryView site={site} base="/search" params={params} data={data} />
    </div>
  );
}
