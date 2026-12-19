import { Suspense } from "react";
import Loading from "@/app/loading";
import { MeStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export default function Page() {
  return <Suspense fallback={<Loading />}><MeStatic /></Suspense>;
}
