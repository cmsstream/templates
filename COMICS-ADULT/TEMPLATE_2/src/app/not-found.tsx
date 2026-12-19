// An address that no page has: it is outside the library frame, so this page brings its own frame.
import type { Metadata } from "next";
import { NotFoundView } from "@/components/lib/not-found-view";

export const metadata: Metadata = { robots: { index: false } };

export default function NotFound() {
  return <div className="lb lb-solo"><main className="lb-main"><NotFoundView /></main></div>;
}
