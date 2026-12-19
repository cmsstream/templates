"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useSite();
  return (
    <div role="alert" className="mx-auto grid max-w-xl place-items-center gap-4 py-16 text-center">
      <h1 className="text-3xl font-bold">{t.broke}</h1>
      <p className="text-muted-foreground">{t.somethingWrong}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="kit-button">{t.retry}</button>
        <Link href="/" className="kit-button kit-quiet">{t.goHome}</Link>
      </div>
    </div>
  );
}
