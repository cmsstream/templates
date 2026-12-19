import type { Site } from "@/kit/cms";
import { myWords } from "@/lib/words";
import { DirectoryView, loadDirectory, type DirectoryData, type DirParams } from "./directory";

export const loadDirectoryPage = (site: Site, params: DirParams) => loadDirectory(site, params);

export function DirectoryPageView({ site, params, data }: { site: Site; params: DirParams; data: DirectoryData }) {
  const w = myWords(site.language);
  return (
    <div className="cf-stack">
      <header className="cf-pagehead"><h1>{w.directory}</h1><p className="cf-bubble">{w.directoryHelp}</p></header>
      <DirectoryView site={site} base="/directory" params={params} data={data} />
    </div>
  );
}
