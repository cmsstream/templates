import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeletons";
import { EntityStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_" }]; // one page for all the performers

export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><EntityStatic kind="performer" /></Suspense>;
}
