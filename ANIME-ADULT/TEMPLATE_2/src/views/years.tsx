// The years page: no data, only the markup. Both builds use it (ADR-002).
import { Frame } from "@/components/frame";
import { Crumbs } from "@/components/ui";
import type { Site } from "@/kit/cms";
import { ctxOf } from "@/lib/ctx";
import { FIRST_YEAR, thisYear } from "@/lib/params";

export function YearsView({ site }: { site: Site }) {
  const { t, w } = ctxOf(site);
  const years = Array.from({ length: thisYear() - FIRST_YEAR + 1 }, (_, i) => thisYear() - i);
  return (
    <Frame>
      <Crumbs label={w.breadcrumb} items={[{ name: t.home, href: "/" }, { name: w.years }]} />
      <h1 className="cb-h1">{w.years}</h1>
      <ul className="cb-years cb-wide">
        {years.map((y) => <li key={y}><a href={`/year/${y}`}>{y}</a></li>)}
      </ul>
    </Frame>
  );
}
