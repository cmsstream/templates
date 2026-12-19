"use client";
import { Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

function Box({ value }: { value: string }) {
  const { t, language } = useSite();
  const w = myWords(language);
  return (
    <form action="/search" method="get" role="search" className="flex min-w-0 flex-1 items-center gap-1.5">
      <input key={value} type="search" name="q" defaultValue={value} className="field min-w-0 flex-1" aria-label={t.search}
        placeholder={w.searchHint} maxLength={300} autoComplete="off" enterKeyHint="search" />
      <button type="submit" className="icon-btn shrink-0" aria-label={t.find} title={t.find}><Search size={18} aria-hidden="true" /></button>
    </form>
  );
}

function Filled() {
  const pathname = usePathname();
  const params = useSearchParams();
  return <Box value={pathname === "/search" ? params.get("q") ?? "" : ""} />;
}

/** The search field of the thin bar. It shows the search text again on /search. */
export function HeaderSearch() {
  return (
    <Suspense fallback={<Box value="" />}>
      <Filled />
    </Suspense>
  );
}
