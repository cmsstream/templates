import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeletons";
import { PublisherStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_" }]; // one page for all the publishers
export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><PublisherStatic /></Suspense>;
}
