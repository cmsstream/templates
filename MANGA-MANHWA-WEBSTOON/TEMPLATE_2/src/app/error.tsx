"use client";
import { useSite } from "@/components/site-context";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useSite();
  return (
    <div className="dex-card mx-auto flex max-w-md flex-col items-start gap-3 p-5" role="alert">
      <h1 className="text-lg font-extrabold">{t.broke}</h1>
      <button type="button" className="dex-btn" data-primary onClick={reset}>{t.retry}</button>
    </div>
  );
}
