import type { Metadata } from "next";
import { Frame } from "@/components/frame";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  const site = await getSite();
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
