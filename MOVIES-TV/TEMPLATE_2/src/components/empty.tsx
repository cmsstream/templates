import Link from "@/components/link";
import type { Words } from "@/kit/text";

/** The catalog does not answer: the frame stays, the visitor can try again. */
export function Down({ t, href }: { t: Words; href: string }) {
  return (
    <div role="status" className="mag-empty">
      <p>{t.noCatalog}</p>
      <Link href={href} className="mag-link mag-small-caps" prefetch={false}>{t.retry}</Link>
    </div>
  );
}
