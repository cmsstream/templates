import { Suspense } from "react";
import { HeroSkeleton } from "@/components/skeletons";
import { TitleStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_" }]; // one page for all the titles

export default function Page() {
  return <Suspense fallback={<HeroSkeleton />}><TitleStatic /></Suspense>;
}
