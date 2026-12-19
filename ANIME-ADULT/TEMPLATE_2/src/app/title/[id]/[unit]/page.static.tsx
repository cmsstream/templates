import { Suspense } from "react";
import { PageSkeleton, EpisodeStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_", unit: "_" }]; // one page for all the episodes

export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><EpisodeStatic /></Suspense>;
}
