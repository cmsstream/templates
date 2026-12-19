import { Container } from "@/components/parts";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export function LegalView({ site }: { site: Site }) {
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
