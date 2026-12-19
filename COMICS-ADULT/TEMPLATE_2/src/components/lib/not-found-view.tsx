import { SearchX } from "lucide-react";
import Link from "@/components/link";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";

/** The page does not exist: the frame stays, the visitor has a way back. */
export function NotFoundView({ t, w }: { t: Words; w: MyWords }) {
  return (
    <div className="lb-page">
      <div className="lb-state">
        <SearchX size={36} strokeWidth={1.5} aria-hidden="true" />
        <h1 className="lb-state-title">{t.lost}</h1>
        <div className="lb-actions">
          <Link href="/" className="lb-btn" data-primary>{t.goHome}</Link>
          <Link href="/series" className="lb-btn">{w.allSeries}</Link>
        </div>
      </div>
    </div>
  );
}
