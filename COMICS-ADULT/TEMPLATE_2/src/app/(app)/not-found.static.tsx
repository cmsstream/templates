"use client";
// Static build (ADR-002): the same page, the words come from the site context.
import { NotFoundView } from "@/components/lib/not-found-view";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

export default function NotFound() {
  const { t, language } = useSite();
  return <NotFoundView t={t} w={myWords(language)} />;
}
