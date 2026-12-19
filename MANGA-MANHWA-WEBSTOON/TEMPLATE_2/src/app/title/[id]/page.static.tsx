import { Suspense } from "react";
import Loading from "@/app/loading";
import { TitleStatic } from "@/components/static-pages";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_" }]; // one page for all the titles

export default function Page() {
  return <Suspense fallback={<Loading />}><TitleStatic /></Suspense>;
}
