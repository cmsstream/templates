import { SearchX } from "lucide-react";
import Link from "next/link";
import { context } from "@/lib/context";

/** The page does not exist: the frame stays, the visitor has a way back. */
export async function NotFoundView() {
  const { t, w } = await context();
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
