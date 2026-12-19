"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const { t } = useSite();
  return (
    <div className="mag-page-head" role="alert" style={{ minHeight: "50vh" }}>
      <h1 className="mag-display mag-d1">{t.broke}</h1>
      <p style={{ display: "flex", gap: "1.5rem" }}>
        <button type="button" className="mag-link mag-small-caps" onClick={reset}>{t.retry}</button>
        <Link href="/" className="mag-link mag-small-caps">{t.goHome}</Link>
      </p>
    </div>
  );
}
