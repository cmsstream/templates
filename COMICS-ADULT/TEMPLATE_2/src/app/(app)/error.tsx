"use client";
import { ErrorView } from "@/components/lib/error-view";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  return <ErrorView reset={reset} />;
}
