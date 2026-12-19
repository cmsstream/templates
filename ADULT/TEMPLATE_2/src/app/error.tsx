"use client";
import { useSite } from "@/components/site-context";

export default function Error({ reset }: { error: Error; reset: () => void }) {
  const { t } = useSite();
  return (
    <div className="xv-empty" role="alert">
      <h1 className="xv-h1">{t.broke}</h1>
      <p><button type="button" className="xv-button" onClick={reset}>{t.retry}</button> <a href="/">{t.goHome}</a></p>
    </div>
  );
}
