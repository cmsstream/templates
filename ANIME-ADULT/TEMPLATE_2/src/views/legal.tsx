// The legal page: no data, only the markup. Both builds use it (ADR-002).
import { Frame } from "@/components/frame";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export function LegalView({ site }: { site: Site }) {
  const t = wordsFor(site.language);
  return (
    <Frame>
      <article className="cb-prose">
        <h1 className="cb-h1">{t.legal}</h1>
        {site.legal && <p dir="auto">{site.legal}</p>}
        <p>{t.contact}: <a className="underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
      </article>
    </Frame>
  );
}
