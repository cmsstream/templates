import { Suspense } from "react";
import { ReaderStatic } from "@/components/static-pages";
import Loading from "@/app/loading";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_", unit: "_" }]; // one page for all the chapters

export default function Page() {
  return <Suspense fallback={<Loading />}><ReaderStatic /></Suspense>;
}
