// /channels and /performers: the same page for two kinds.
import { Directory, loadDirectory, type DirectoryData } from "@/components/directory";
import type { Site } from "@/kit/cms";
import type { SP } from "@/lib/params";
import { textFor } from "@/lib/words";

type Kind = "channels" | "performers";

const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
/** The filters of the address: search text, letter A to Z, page. */
const read = (sp: SP) => ({
  q: one(sp.q).trim().slice(0, 100),
  letter: /^[A-Za-z]$/.test(one(sp.letter)) ? one(sp.letter).toUpperCase() : "",
  page: Math.min(2000, Math.max(1, Math.trunc(Number(one(sp.page))) || 1)),
});

export function loadDirectoryPage(kind: Kind, sp: SP) {
  const { q, letter, page } = read(sp);
  return loadDirectory(kind, q, page, letter);
}

export function DirectoryView({ kind, site, sp, found }: { kind: Kind; site: Site; sp: SP; found: DirectoryData }) {
  const { q, letter, page } = read(sp);
  return (
    <>
      <h1 className="mb-3 text-xl font-extrabold md:text-2xl">{textFor(site.language)[kind]}</h1>
      <Directory kind={kind} language={site.language} base={`/${kind}`} q={q} letter={letter} page={page} tools found={found} />
    </>
  );
}
