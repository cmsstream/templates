import type { Metadata } from "next";
import { getSite } from "@/kit/cms";
import { textFor } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: textFor((await getSite()).language).legal, alternates: { canonical: "/legal" } };
}

export default async function Legal() {
  const site = await getSite();
  const t = textFor(site.language);
  return (
    <article className="mx-auto grid max-w-3xl gap-4">
      <h1 className="text-xl font-extrabold md:text-2xl">{t.legal}</h1>
      <p className="w-fit rounded-[var(--r)] border border-border px-2.5 py-1 text-xs font-bold">{t.adultsOnly}</p>
      {site.legal && <p className="whitespace-pre-line break-words text-sm leading-relaxed" dir="auto">{site.legal}</p>}
      {site.contact && (
        <p className="text-sm">{t.contact}: <a className="font-semibold underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
      )}
    </article>
  );
}
