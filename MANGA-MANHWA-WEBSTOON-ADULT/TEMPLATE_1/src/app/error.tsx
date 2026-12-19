"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const { t } = useSite();
  return (
    <div className="wrap py-14 text-center">
      <h1 className="text-xl font-bold">{t.broke}</h1>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <button type="button" className="btn btn-main" onClick={reset}>{t.retry}</button>
        <Link href="/" className="btn">{t.goHome}</Link>
      </div>
    </div>
  );
}
