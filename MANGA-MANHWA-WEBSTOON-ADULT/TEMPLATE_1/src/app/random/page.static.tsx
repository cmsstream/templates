import { Suspense } from "react";
import { WallSkeleton } from "@/components/skeletons";
import { RandomStatic } from "@/components/static-pages";

// Static build (ADR-002): /random is a route on the server (a 307). Here the browser makes the same choice and changes the address.
export default function Page() {
  return <Suspense fallback={<WallSkeleton />}><RandomStatic /></Suspense>;
}
