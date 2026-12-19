// The catalog does not answer: the page keeps its frame and shows this.
import Link from "@/components/link";
import { RefreshCw } from "lucide-react";
import type { Words } from "@/kit/text";

export function CatalogNotice({ t, href }: { t: Words; href: string }) {
  return (
    <div className="dex-card flex flex-col items-start gap-3 p-4" role="status">
      <p className="text-sm">{t.noCatalog}</p>
      <Link href={href} className="dex-btn" data-primary><RefreshCw size={14} aria-hidden="true" />{t.retry}</Link>
    </div>
  );
}

export function SectionHead({ title, href, more }: { title: string; href?: string; more?: string }) {
  return (
    <div className="mb-2 flex items-baseline justify-between gap-3">
      <h2 className="text-[15px] font-extrabold tracking-tight" dir="auto">{title}</h2>
      {href && more && <Link href={href} className="inline-flex min-h-7 items-center text-xs text-muted-foreground hover:text-foreground">{more}</Link>}
    </div>
  );
}
