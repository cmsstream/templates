import type { Metadata } from "next";
import { context } from "@/lib/page";
import { YearsView } from "@/views/years";

export async function generateMetadata(): Promise<Metadata> {
  const { w } = await context();
  return { title: w.years, alternates: { canonical: "/years" } };
}

export default async function Years() {
  const { site } = await context();
  return <YearsView site={site} />;
}
