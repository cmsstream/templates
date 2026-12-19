import { Suspense } from "react";
import { WatchStatic } from "@/components/static-pages";

// Static build (ADR-002): a small client page sends the browser to the title (the server build sends a redirect).
export const dynamicParams = false;
export const generateStaticParams = () => [{ id: "_" }]; // one page for all the titles

export default function Page() {
  return <Suspense><WatchStatic /></Suspense>;
}
