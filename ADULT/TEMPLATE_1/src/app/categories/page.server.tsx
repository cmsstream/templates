import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { textFor } from "@/lib/words";
import { CategoriesView, loadCategories } from "@/views/categories";

export async function generateMetadata(): Promise<Metadata> {
  return { title: textFor((await getSite()).language).categories, alternates: { canonical: "/categories" } };
}

export default async function Categories() {
  const site = await getSite();
  return <CategoriesView site={site} fac={await loadCategories(site)} />;
}
