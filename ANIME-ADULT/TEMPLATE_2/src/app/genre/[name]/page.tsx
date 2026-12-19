import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { facets as loadFacets } from "@/catalog";
import { Browse } from "@/components/browse";
import { context } from "@/lib/page";
import type { Params } from "@/lib/params";

type Props = { params: Promise<{ name: string }>; searchParams: Promise<Params> };

const nameOf = async (props: Props) => decodeURIComponent((await props.params).name).slice(0, 60);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const name = await nameOf(props);
  const { w } = await context();
  return { title: w.inGenre.replace("{name}", name), alternates: { canonical: `/genre/${encodeURIComponent(name)}` } };
}

export default async function GenrePage(props: Props) {
  const c = await context();
  const name = await nameOf(props);
  const known = await loadFacets(c.site).catch(() => null);
  if (known && !known.genres.some((g) => g.id === name)) notFound();
  return (
    <Browse c={c} path={`/genre/${encodeURIComponent(name)}`} filter={{ genres: [name] }} params={await props.searchParams} heading={name}
      crumbs={[{ name: c.t.genres, href: "/genres" }]} />
  );
}
