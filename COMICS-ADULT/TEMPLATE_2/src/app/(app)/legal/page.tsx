import type { Metadata } from "next";
import { Toolbar } from "@/components/lib/toolbar";
import { context } from "@/lib/context";

export async function generateMetadata(): Promise<Metadata> {
  return { title: (await context()).t.legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  const { site, t, w, lang } = await context();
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
