import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeletons";
import { CountryStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ code: "_" }]; // one page for all the values

export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><CountryStatic /></Suspense>;
}
