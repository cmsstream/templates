import { Suspense } from "react";
import { PageSkeleton } from "@/components/cf/skeleton";
import { ReaderStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_", unit: "_" }]; // one page for all the values

export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><ReaderStatic /></Suspense>;
}
