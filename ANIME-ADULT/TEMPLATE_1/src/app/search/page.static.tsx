import { Suspense } from "react";
import { SearchStatic } from "@/components/static-pages";
import Loading from "@/app/loading";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export default function Page() {
  return <Suspense fallback={<Loading />}><SearchStatic /></Suspense>;
}
