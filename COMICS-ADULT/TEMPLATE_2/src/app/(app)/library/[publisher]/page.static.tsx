import { Suspense } from "react";
import { PageSkeleton } from "@/components/lib/page-skeleton";
import { LibraryStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ publisher: "_" }]; // one page for all the libraries

export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><LibraryStatic /></Suspense>;
}
