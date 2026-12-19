import Link from "@/components/link";
import { facets, type Facets } from "@/catalog";
import type { Site } from "@/kit/cms";
import { part, searchHref } from "@/lib/format";
import { myWords } from "@/lib/words";

export const loadInfo = (site: Site) => facets(site).catch(() => null);

export function InfoView({ site, data: filters }: { site: Site; data: Facets | null }) {
  const w = myWords(site.language);
  const tag = filters?.tags[0]?.name ?? "";
  const genre = filters?.genres.find((g) => g.name === "Drama")?.name ?? filters?.genres[0]?.name ?? "";
  // Each row: what you write, what it means. A row without a real example from the catalog has no link.
  const rows: { syntax: string; meaning: string; example: string }[] = [
    { syntax: "words", meaning: w.hPlain, example: "" },
    { syntax: 'tag:"name"', meaning: w.hTag, example: tag ? part("tag", tag) : "" },
    { syntax: '-tag:"name"', meaning: w.hNotTag, example: tag ? part("tag", tag, true) : "" },
    { syntax: "genre:name", meaning: w.hGenre, example: genre ? part("genre", genre) : "" },
    { syntax: "-genre:name", meaning: w.hNotGenre, example: genre ? part("genre", genre, true) : "" },
    { syntax: "country:kr", meaning: w.hCountry, example: "country:kr" },
    { syntax: "status:finished", meaning: w.hStatus, example: "status:finished" },
    { syntax: "year:2020", meaning: w.hYear, example: "year:2018-2020" },
    { syntax: "sort:popular", meaning: w.hSort, example: "sort:popular" },
  ];
  return (
    <div className="wrap max-w-4xl py-5">
      <h1 className="text-xl font-bold">{w.helpTitle}</h1>
      <p className="mt-2 text-muted-foreground">{w.helpIntro}</p>
      <div className="mt-5 overflow-x-auto [contain:paint]">
        <table className="w-full min-w-[34rem] border-collapse text-start text-sm">
          <thead>
            <tr className="border-b border-border text-start text-muted-foreground">
              <th scope="col" className="py-2 pe-3 text-start font-semibold">{w.helpSyntax}</th>
              <th scope="col" className="py-2 pe-3 text-start font-semibold">{w.helpMeaning}</th>
              <th scope="col" className="py-2 text-start font-semibold">{w.hExamples}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.syntax} className="border-b border-border align-top">
                <td className="py-2.5 pe-3"><code dir="ltr" className="rounded bg-secondary px-1.5 py-0.5">{row.syntax}</code></td>
                <td className="py-2.5 pe-3">{row.meaning}</td>
                <td className="py-2.5">
                  {row.example ? (
                    <Link href={searchHref(row.example)} className="pill"><span dir="ltr">{row.example}</span></Link>
                  ) : null}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul className="mt-5 list-disc space-y-1 ps-5 text-sm text-muted-foreground">
        <li>{w.hAny}</li>
        <li>{w.hUnknown}</li>
      </ul>
    </div>
  );
}
