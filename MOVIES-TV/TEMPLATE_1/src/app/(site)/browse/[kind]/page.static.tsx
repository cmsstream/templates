import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeletons";
import { BrowseStatic } from "@/components/static-pages";
import type { BrowseKind } from "@/views/browse";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ kind: "films" }, { kind: "series" }];

export default async function Page({ params }: { params: Promise<{ kind: string }> }) {
  const { kind } = await params;
  return <Suspense fallback={<PageSkeleton />}><BrowseStatic kind={kind as BrowseKind} /></Suspense>;
}
