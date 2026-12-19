import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { context } from "@/lib/page";
import type { Params } from "@/lib/params";
import { BrowseView, genreFrame, loadGenre } from "@/views/browse";

type Props = { params: Promise<{ name: string }>; searchParams: Promise<Params> };

const nameOf = async (props: Props) => decodeURIComponent((await props.params).name).slice(0, 60);

export async function generateMetadata(props: Props): Promise<Metadata> {
  const name = await nameOf(props);
  const { w } = await context();
  return { title: w.inGenre.replace("{name}", name), alternates: { canonical: `/genre/${encodeURIComponent(name)}` } };
}

export default async function GenrePage(props: Props) {
  const { site } = await context();
  const name = await nameOf(props);
  const data = await loadGenre(site, name, await props.searchParams);
  if (!data) notFound();
  return <BrowseView site={site} data={data} {...genreFrame(site, name)} />;
}
