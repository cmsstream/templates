import { Suspense } from "react";
import { UnitStatic } from "@/components/static-pages";
import Loading from "@/app/loading";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_", unit: "_" }]; // one page for all the episodes

export default function Page() {
  return <Suspense fallback={<Loading />}><UnitStatic /></Suspense>;
}
