"use client";
import { useParams } from "next/navigation";

/** The <slug> of /anime/<slug>. Static build (ADR-002): the page is /anime/_ for all titles, thus the real slug comes
 * from the address in the browser. */
export function useAnimeSlug(): string {
  const params = useParams<{ slug: string }>();
  if (process.env.NEXT_PUBLIC_STATIC === "1" && typeof window !== "undefined") {
    const match = window.location.pathname.match(/^\/anime\/([^/]+)/);
    if (match && match[1] !== "_") return decodeURIComponent(match[1]);
  }
  return params.slug;
}
