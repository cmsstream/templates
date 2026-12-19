import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export function LegalView({ site }: { site: Site }) {
  const t = wordsFor(site.language);
  return (
    <article className="wrap max-w-3xl space-y-3 py-5">
      <h1 className="text-xl font-bold">{t.legal}</h1>
      {site.legal && <p className="whitespace-pre-line" dir="auto">{site.legal}</p>}
      <p>{t.contact}: <a className="underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </article>
  );
}
