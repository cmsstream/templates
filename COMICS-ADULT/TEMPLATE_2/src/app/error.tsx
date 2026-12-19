"use client";
import { ErrorView } from "@/components/lib/error-view";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <div className="lb lb-solo"><main className="lb-main"><ErrorView reset={reset} /></main></div>;
}
