import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { LegalBody } from "@/components/legal-body";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).legal, alternates: { canonical: "/legal" } };
}

export default function Legal() {
  return <LegalBody />;
}
