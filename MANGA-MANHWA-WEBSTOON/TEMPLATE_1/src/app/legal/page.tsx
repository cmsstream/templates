import type { Metadata } from "next";
import { Container } from "@/components/parts";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  const site = await getSite();
  const t = wordsFor(site.language);
  return (
    <Container className="py-8">
      <article className="max-w-2xl">
        <h1 className="mb-4 text-3xl font-black tracking-tight md:text-4xl">{t.legal}</h1>
        {site.legal && <p className="mb-4 whitespace-pre-line leading-relaxed" dir="auto">{site.legal}</p>}
        <p>{t.contact}: <a className="font-bold underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
      </article>
    </Container>
  );
}
