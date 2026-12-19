import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";

export function LegalView({ site }: { site: Site }) {
  const t = wordsFor(site.language);
  return (
    <article className="dex-card mx-auto flex max-w-2xl flex-col gap-3 p-4">
      <h1 className="text-lg font-extrabold tracking-tight">{t.legal}</h1>
      {site.legal && <p className="whitespace-pre-line text-[13px] leading-relaxed" dir="auto">{site.legal}</p>}
      <p className="text-[13px]">{t.contact}: <a className="underline" href={`mailto:${site.contact}`}>{site.contact}</a></p>
    </article>
  );
}
