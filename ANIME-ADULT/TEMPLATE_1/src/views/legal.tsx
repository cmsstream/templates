import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export function LegalView({ site }: { site: Site }) {
  const t = wordsFor(site.language);
  return (
    <article className="mx-auto flex max-w-3xl flex-col gap-4">
      <h1 className="text-2xl font-bold md:text-3xl">{t.legal}</h1>
      {site.legal && <p className="whitespace-pre-line leading-relaxed text-muted-foreground" dir="auto">{site.legal}</p>}
      <p>{t.contact}: <a className="font-semibold underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </article>
  );
}
