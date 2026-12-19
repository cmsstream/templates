"use client";
import Link from "@/components/link";
import { useT } from "@/lib/use-t";

export default function NotFound() {
  const { t } = useT();
  return (
    <div className="grid place-items-center gap-3 py-20 text-center">
      <h1 className="text-xl font-extrabold md:text-2xl">{t.lost}</h1>
      <div className="flex flex-wrap justify-center gap-2">
        <Link href="/" className="inline-flex min-h-11 items-center rounded-[var(--r)] bg-primary px-5 text-sm font-bold text-primary-foreground">{t.goHome}</Link>
        <Link href="/categories" className="inline-flex min-h-11 items-center rounded-[var(--r)] border border-border bg-secondary px-5 text-sm font-semibold">{t.categories}</Link>
      </div>
    </div>
  );
}
