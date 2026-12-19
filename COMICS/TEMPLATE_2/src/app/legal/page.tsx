import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export async function generateMetadata(): Promise<Metadata> {
  return { title: wordsFor((await getSite()).language).legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  const site = await getSite();
  const t = wordsFor(site.language);
  return (
    <article className="gc-panel mx-auto max-w-3xl p-6 md:p-10">
      <h1 className="text-2xl font-extrabold md:text-4xl">{t.legal}</h1>
      {site.legal && <p className="mt-5 whitespace-pre-line leading-relaxed" dir="auto">{site.legal}</p>}
      <p className="mt-6">{t.contact}: <a className="font-semibold underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </article>
  );
}
