import type { Metadata } from "next";
import { context } from "@/lib/page";
import { GenresView, loadGenres } from "@/views/genres";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await context();
  return { title: t.genres, alternates: { canonical: "/genres" } };
}

export default async function Genres() {
  const { site } = await context();
  return <GenresView site={site} known={await loadGenres(site)} />;
}
