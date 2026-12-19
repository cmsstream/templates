"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

export default function NotFound() {
  const { t, language } = useSite();
  const w = myWords(language);
  return (
    <div className="wrap py-14 text-center">
      <h1 className="text-xl font-bold">{t.lost}</h1>
      <div className="mt-5 flex flex-wrap justify-center gap-2">
        <Link href="/" className="btn btn-main">{t.goHome}</Link>
        <Link href="/random" prefetch={false} className="btn">{w.random}</Link>
      </div>
    </div>
  );
}
