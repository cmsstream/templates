import { Toolbar } from "@/components/lib/toolbar";
import type { Site } from "@/kit/cms";
import { siteWords } from "@/lib/site-words";

export function LegalView({ site }: { site: Site }) {
  const { t, w, lang } = siteWords(site);
  return (
    <>
      <Toolbar t={t} w={w} lang={lang} title={t.legal} heading={false} />
      <article className="lb-page lb-prose">
        <h1>{t.legal}</h1>
        {site.legal && <p className="whitespace-pre-line" dir="auto">{site.legal}</p>}
        <p>{t.contact}: <a href={`mailto:${site.contact}`}>{site.contact}</a></p>
      </article>
    </>
  );
}
