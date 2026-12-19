import type { Metadata } from "next";
import { context } from "@/lib/context";
import { LegalView } from "@/views/legal";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await context()).t.legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  const { site } = await context();
  return <LegalView site={site} />;
}
