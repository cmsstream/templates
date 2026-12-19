import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export function LegalView({ site }: { site: Site }) {
  const t = wordsFor(site.language);
  return (
    <article className="eh-box eh-pad eh-index">
      <h1 className="eh-h1">{t.legal}</h1>
      {site.legal && <p className="whitespace-pre-line" dir="auto">{site.legal}</p>}
      <p>{t.contact}: <a className="underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </article>
  );
}
