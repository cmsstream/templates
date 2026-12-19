import { PageBand } from "@/components/cards";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export function LegalView({ site }: { site: Site }) {
  const t = wordsFor(site.language);
  return (
    <>
      <PageBand title={t.legal} />
      <article className="cx-wrap cx-section">
        {site.legal && <p className="cx-prose whitespace-pre-line" dir="auto">{site.legal}</p>}
        <p className="cx-prose">{t.contact}: <a className="underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
      </article>
    </>
  );
}
