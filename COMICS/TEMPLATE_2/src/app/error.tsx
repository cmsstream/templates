"use client";
import Link from "@/components/link";
import { useWords } from "@/components/use-words";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  const { t } = useWords();
  return (
    <div className="gc-panel mx-auto my-10 max-w-xl p-10 text-center" role="alert">
      <h1 className="text-2xl font-extrabold">{t.broke}</h1>
      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="kit-button !rounded-full">{t.retry}</button>
        <Link href="/" className="kit-button kit-quiet !rounded-full">{t.goHome}</Link>
      </div>
    </div>
  );
}
