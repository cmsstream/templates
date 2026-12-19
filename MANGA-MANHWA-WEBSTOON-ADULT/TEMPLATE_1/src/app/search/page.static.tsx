import { Suspense } from "react";
import { WallSkeleton } from "@/components/skeletons";
import { SearchStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export default function Page() {
  return <Suspense fallback={<WallSkeleton />}><SearchStatic /></Suspense>;
}
