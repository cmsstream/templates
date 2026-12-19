import type { Title } from "@/catalog/types";
import { Cover } from "./cover";
import { countryName } from "@/lib/format";

const meta = (title: Title, language: string) =>
  title.country ? `${title.country} · ${countryName(title.country, language)}` : title.year ? String(title.year) : "";

/** The wall of covers. `path` makes the address of a title (pathOf of the catalog, passed by the page). `oneRow`: a fixed row of 5; narrow screens show full rows only. */
export function CoverWall({ titles, language, path, firstRow = 0, oneRow = false }: { titles: Title[]; language: string; path: (t: Title) => string; firstRow?: number; oneRow?: boolean }) {
  return (
    <ul className={`wall m-0 list-none p-0 ${oneRow ? "wall-row" : ""}`}>
      {titles.map((title, i) => (
        <li key={title.id} className="min-w-0">
          <Cover href={path(title)} name={title.name} src={title.cover} meta={meta(title, language)} first={i < firstRow} />
        </li>
      ))}
    </ul>
  );
}
