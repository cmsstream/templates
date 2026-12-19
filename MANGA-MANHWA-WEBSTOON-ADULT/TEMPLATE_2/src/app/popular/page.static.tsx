import { Suspense } from "react";
import { GalleryStatic } from "@/components/static-pages";
import Loading from "@/app/loading";

// Static build (ADR-002): the Worker writes the title and the SEO tags.
export default function Page() {
  return <Suspense fallback={<Loading />}><GalleryStatic kind="popular" /></Suspense>;
}
