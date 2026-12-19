import type { Metadata } from "next";
import { Frame } from "@/components/frame";
import { Crumbs } from "@/components/ui";
import { context } from "@/lib/page";
import { FIRST_YEAR, thisYear } from "@/lib/params";

export async function generateMetadata(): Promise<Metadata> {
  const { w } = await context();
  return { title: w.years, alternates: { canonical: "/years" } };
}

export default async function Years() {
  const { t, w } = await context();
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
