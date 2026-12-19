import { Suspense } from "react";
import { PageSkeleton } from "@/components/skeletons";
import { DirectoryStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.

export default function Page() {
  return <Suspense fallback={<PageSkeleton />}><DirectoryStatic kind="performer" /></Suspense>;
}
