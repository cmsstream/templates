"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const { t } = useSite();
  return (
    <div className="cx-dark cx-cut-b">
      <div className="cx-wrap cx-series-head">
        <h1 className="cx-display mb-4" style={{ fontSize: "clamp(2.2rem, 6vw, 4rem)" }}>{t.broke}</h1>
        <div className="flex flex-wrap gap-3 pb-4">
          <button type="button" className="cx-btn" onClick={reset}>{t.retry}</button>
          <Link href="/" className="cx-btn cx-btn-ghost">{t.goHome}</Link>
        </div>
      </div>
    </div>
  );
}
