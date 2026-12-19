import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export function LegalView({ site }: { site: Site }) {
  const t = wordsFor(site.language);
  return (
    <article className="max-w-3xl px-[var(--gutter)] pb-8 pt-[calc(var(--hdr)+1.5rem)]">
      <h1 className="mb-4 text-3xl font-bold">{t.legal}</h1>
      {site.legal && <p className="whitespace-pre-line" dir="auto">{site.legal}</p>}
      <p className="mt-4">{t.contact}: <a className="underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </article>
  );
}
