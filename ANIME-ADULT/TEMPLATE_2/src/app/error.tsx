"use client";
import { useSite } from "@/components/site-context";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useSite();
  return (
    <div className="cb-cols">
      <div className="cb-main">
        <h1 className="cb-h1">{t.broke}</h1>
        <div className="cb-notice" role="alert">
          <p>{t.somethingWrong}</p>
          <div className="cb-form-actions">
            <button type="button" className="cb-btn" onClick={reset}>{t.retry}</button>
            <a className="cb-btn cb-ghost" href="/">{t.goHome}</a>
          </div>
        </div>
      </div>
    </div>
  );
}
