import { Suspense } from "react";
import { PageSkeleton } from "@/components/lib/page-skeleton";
import { HomeStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.

export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><HomeStatic /></Suspense>;
}
