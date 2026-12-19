import type { Metadata } from "next";
import { PageBand } from "@/components/cards";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  const site = await getSite();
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
