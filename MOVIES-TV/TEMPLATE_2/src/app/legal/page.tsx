import type { Metadata } from "next";
import { PageHead } from "@/components/page-head";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  const site = await getSite();
  const t = wordsFor(site.language);
  return (
    <article>
      <PageHead title={t.legal} />
      {site.legal && <p className="mag-body" style={{ whiteSpace: "pre-line" }} dir="auto">{site.legal}</p>}
      <p style={{ marginTop: "1.5rem" }}>{t.contact}: <a className="mag-link" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </article>
  );
}
