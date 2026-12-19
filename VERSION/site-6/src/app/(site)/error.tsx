"use client";
import { useSite } from "@/components/site-context";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useSite();
  return (
    <div role="alert" className="flex min-h-[70svh] flex-col items-center justify-center gap-5 px-[var(--gutter)] pt-[var(--hdr)] text-center">
      <h1 className="text-[clamp(1.6rem,5vw,3rem)] font-black leading-tight">{t.broke}</h1>
      <button type="button" onClick={reset} className="kit-button">{t.retry}</button>
    </div>
  );
}
