import type { Metadata } from "next";
import Container from "@/components/container";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/lib/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  const site = await getSite();
  const t = wordsFor(site.language);
  return (
    <Container className="pt-28 pb-16 min-h-[70vh] flex flex-col gap-4 max-w-3xl">
      <h1 className="text-2xl md:text-3xl font-bold">{t.legal}</h1>
      {site.legal && <p className="whitespace-pre-line text-muted-foreground leading-relaxed" dir="auto">{site.legal}</p>}
      <p>{t.contact}: <a className="underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </Container>
  );
}
