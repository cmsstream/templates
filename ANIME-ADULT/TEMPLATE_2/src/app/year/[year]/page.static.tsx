import { Suspense } from "react";
import { PageSkeleton, YearStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ year: "_" }]; // one page for all the years

export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><YearStatic /></Suspense>;
}
