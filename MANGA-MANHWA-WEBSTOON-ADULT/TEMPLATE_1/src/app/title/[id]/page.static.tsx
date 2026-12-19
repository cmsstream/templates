import { Suspense } from "react";
import { WallSkeleton } from "@/components/skeletons";
import { TitleStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_" }]; // one page for all the titles

export default function Page() {
  return <Suspense fallback={<WallSkeleton />}><TitleStatic /></Suspense>;
}
