import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Browse } from "@/components/browse";
import { context } from "@/lib/page";
import { FIRST_YEAR, thisYear, type Params } from "@/lib/params";
import { fill } from "@/lib/words";

type Props = { params: Promise<{ year: string }>; searchParams: Promise<Params> };

const yearOf = async (props: Props) => {
  const text = (await props.params).year;
  const year = /^\d{4}$/.test(text) ? Number(text) : 0;
  return year >= FIRST_YEAR - 30 && year <= thisYear() + 1 ? year : 0;
};

export async function generateMetadata(props: Props): Promise<Metadata> {
  const year = await yearOf(props);
  if (!year) return { robots: { index: false } };
  const { w } = await context();
  return { title: fill(w.releasedIn, { year }), alternates: { canonical: `/year/${year}` } };
}

export default async function YearPage(props: Props) {
  const year = await yearOf(props);
  if (!year) notFound();
  const c = await context();
  return (
    <Browse c={c} path={`/year/${year}`} filter={{ year, yearTo: year }} params={await props.searchParams}
      heading={fill(c.w.releasedIn, { year })} crumbs={[{ name: c.w.years, href: "/years" }]} />
  );
}
