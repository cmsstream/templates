import { Suspense } from "react";
import { LegalStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export default function Page() {
  return <Suspense><LegalStatic /></Suspense>;
}
