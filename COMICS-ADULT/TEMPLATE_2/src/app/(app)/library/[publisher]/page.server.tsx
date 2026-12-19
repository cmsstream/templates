import type { Metadata } from "next";
import { context } from "@/lib/context";
import type { SP } from "@/lib/params";
import { findPublisher, LibraryView, loadLibrary } from "@/views/library";

type Props = { params: Promise<{ publisher: string }>; searchParams: Promise<SP> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const publisher = await findPublisher((await params).publisher);
  return publisher ? { title: publisher.name, alternates: { canonical: `/library/${publisher.id}` } } : { robots: { index: false } };
}

/** A library = a publisher. Tabs: its series, and its issues among the latest releases. */
export default async function LibraryPage({ params, searchParams }: Props) {
  const { publisher: id } = await params;
  const { site } = await context();
  return <LibraryView site={site} data={await loadLibrary(site, id, await searchParams)} />;
}
