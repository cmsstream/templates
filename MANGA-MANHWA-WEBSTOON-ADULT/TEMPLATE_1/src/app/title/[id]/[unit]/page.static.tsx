import { Suspense } from "react";
import { WallSkeleton } from "@/components/skeletons";
import { ReaderStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_", unit: "_" }]; // one page for all the chapters of all the titles

export default function Page() {
  return <Suspense fallback={<WallSkeleton />}><ReaderStatic /></Suspense>;
}
