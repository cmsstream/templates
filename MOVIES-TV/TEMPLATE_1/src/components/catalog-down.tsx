import Link from "@/components/link";
import { wordsFor } from "@/kit/text";

/** The catalog does not answer: the page keeps its frame and gives a retry link. */
export function CatalogDownNote({ language, to = "" }: { language: string; to?: string }) {
  const t = wordsFor(language);
  return (
    <div role="status" className="mx-auto mt-12 flex max-w-xl flex-col items-center gap-4 px-[var(--gutter)] py-16 text-center">
      <p className="text-lg">{t.noCatalog}</p>
      <a href={to || "?"} className="kit-button">{t.retry}</a>
      <Link href="/" className="inline-flex min-h-8 items-center text-sm text-muted-foreground underline">{t.goHome}</Link>
    </div>
  );
}
