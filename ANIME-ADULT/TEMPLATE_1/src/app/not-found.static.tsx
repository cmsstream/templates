"use client";
import Link from "@/components/link";
import { useSite } from "@/components/site-context";

export default function NotFound() {
  const { t } = useSite();
  return (
    <div className="mx-auto grid max-w-xl place-items-center gap-4 py-16 text-center">
      <h1 className="text-3xl font-bold">{t.lost}</h1>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/" className="kit-button">{t.goHome}</Link>
        <Link href="/browse" className="kit-button kit-quiet">{t.search}</Link>
      </div>
    </div>
  );
}
