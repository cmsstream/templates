import { ArrowLeft, Menu as MenuIcon } from "lucide-react";
import Link from "@/components/link";
import type { Words } from "@/kit/text";
import { formatNumber } from "@/lib/format";
import type { MyWords } from "@/lib/words";
import { InstantSearch } from "./instant-search";

type Props = {
  t: Words; w: MyWords; lang: string; title: string; count?: number | null; back?: { href: string; label: string };
  /** On a title page the h1 is in the content: the toolbar repeats the name without a heading. */
  heading?: boolean; query?: string;
  /** The name of the website: on phones it stands in place of the title, because the drawer with the name is closed. */
  brand?: string; children?: React.ReactNode;
};

/** The sticky bar on top of the content: menu button, back arrow, title with count, search and the actions of the page. */
export function Toolbar({ t, w, lang, title, count, back, heading = true, query = "", brand, children }: Props) {
  const Title = heading ? "h1" : "p";
  return (
    <div className="lb-bar">
      <button type="button" className="lb-ib lb-only-compact" popoverTarget="drawer" aria-label={t.menu}>
        <MenuIcon size={20} aria-hidden="true" />
      </button>
      {back && (
        <Link href={back.href} className="lb-ib" aria-label={back.label} title={back.label}>
          <ArrowLeft size={20} aria-hidden="true" className="rtl:rotate-180" />
        </Link>
      )}
      <Title className="lb-bar-title" title={brand ?? title}>
        {brand ? <><span className="lg:hidden">{brand}</span><span className="max-lg:hidden" dir="auto">{title}</span></> : title}
      </Title>
      {typeof count === "number" && <span className="lb-badge">{formatNumber(count, lang)}</span>}
      <span className="lb-grow" />
      <InstantSearch w={w} t={{ search: t.search, close: t.close }} initial={query} />
      <div className="lb-bar-actions">{children}</div>
    </div>
  );
}
