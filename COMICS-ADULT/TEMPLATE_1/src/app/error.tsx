"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useSite();
  return (
    <div className="cf-panel cf-bubble cf-empty" role="alert">
      <h1>{t.broke}</h1>
      <div className="cf-actions">
        <button type="button" className="cf-btn cf-btn-primary" onClick={reset}>{t.retry}</button>
        <Link className="cf-btn" href="/">{t.goHome}</Link>
      </div>
    </div>
  );
}
