import { Suspense } from "react";
import { ReportStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export default function Page() {
  return <Suspense><ReportStatic /></Suspense>;
}
