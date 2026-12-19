// An address that no page has: it is outside the library frame, so this page brings its own frame.
import type { Metadata } from "next";
import { NotFoundView } from "@/components/lib/not-found-view";
import { context } from "@/lib/context";

export const metadata: Metadata = { robots: { index: false } };

export default async function NotFound() {
  const { t, w } = await context();
  return <div className="lb lb-solo"><main className="lb-main"><NotFoundView t={t} w={w} /></main></div>;
}
