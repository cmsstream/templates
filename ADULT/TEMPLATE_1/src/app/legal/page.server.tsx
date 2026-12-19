import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { textFor } from "@/lib/words";
import { LegalView } from "@/views/legal";

export async function generateMetadata(): Promise<Metadata> {
  return { title: textFor((await getSite()).language).legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  return <LegalView site={await getSite()} />;
}
