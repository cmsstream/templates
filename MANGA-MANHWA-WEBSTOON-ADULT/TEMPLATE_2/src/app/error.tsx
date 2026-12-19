"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useSite();
  return (
    <div className="eh-index">
      <h1 className="eh-h1">{t.broke}</h1>
      <div className="eh-box eh-pad eh-empty" role="alert">
        <p>{t.somethingWrong}</p>
        <div style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap" }}>
          <button type="button" className="eh-btn eh-btn-main" onClick={reset}>{t.retry}</button>
          <Link href="/" className="eh-btn">{t.goHome}</Link>
        </div>
      </div>
    </div>
  );
}
