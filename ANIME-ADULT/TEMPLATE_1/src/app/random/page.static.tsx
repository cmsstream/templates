import { Suspense } from "react";
import { RandomStatic } from "@/components/static-pages";
import Loading from "@/app/loading";

// Static build (ADR-002): the browser makes the same choice as the server page and goes to the title.
export default function Page() {
  return <Suspense fallback={<Loading />}><RandomStatic /></Suspense>;
}
