"use client";
// Static build (ADR-002): the same page, the words come from the site context.
import { NotFoundView } from "@/components/lib/not-found-view";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

export default function NotFound() {
  const { t, language } = useSite();
  return <div className="lb lb-solo"><main className="lb-main"><NotFoundView t={t} w={myWords(language)} /></main></div>;
}
