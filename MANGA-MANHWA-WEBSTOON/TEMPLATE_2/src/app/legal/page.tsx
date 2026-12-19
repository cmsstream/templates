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
    <article className="dex-card mx-auto flex max-w-2xl flex-col gap-3 p-4">
      <h1 className="text-lg font-extrabold tracking-tight">{t.legal}</h1>
      {site.legal && <p className="whitespace-pre-line text-[13px] leading-relaxed" dir="auto">{site.legal}</p>}
      <p className="text-[13px]">{t.contact}: <a className="underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </article>
  );
}
