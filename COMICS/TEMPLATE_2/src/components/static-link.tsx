"use client";
// Static build (ADR-002): next.config.mjs uses this file for "@/components/link". Next.js loads each link that the visitor
// sees in advance: on Cloudflare that is several requests of the Worker, and one question to the catalog, for each title on
// the screen. Here a page loads when the visitor opens it, still without a full page load.
import NextLink from "next/link";

export default function Link(props: React.ComponentProps<typeof NextLink>) {
  return <NextLink {...props} prefetch={false} />;
}
