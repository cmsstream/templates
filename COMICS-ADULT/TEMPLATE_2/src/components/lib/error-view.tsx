"use client";
import { TriangleAlert } from "lucide-react";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

/** A page failed to load. The visitor can try again or go home. */
export function ErrorView({ reset }: { reset: () => void }) {
  const { t } = useSite();
  return (
    <div className="lb-page">
      <div className="lb-state" role="alert">
        <TriangleAlert size={36} strokeWidth={1.5} aria-hidden="true" />
        <h1 className="lb-state-title">{t.somethingWrong}</h1>
        <p>{t.broke}</p>
        <div className="lb-actions">
          <button type="button" className="lb-btn" data-primary onClick={reset}>{t.retry}</button>
          <Link href="/" className="lb-btn">{t.goHome}</Link>
        </div>
      </div>
    </div>
  );
}
