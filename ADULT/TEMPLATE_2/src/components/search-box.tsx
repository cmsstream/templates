"use client";
import { Search } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";

/** A plain GET form: it works without scripts. The word of the search stays in the field on /search. */
export function SearchBox({ label, placeholder }: { label: string; placeholder: string }) {
  const path = usePathname();
  const q = useSearchParams().get("q") ?? "";
  const value = path === "/search" ? q : "";
  return (
    <form role="search" action="/search" method="get" className="xv-search">
      <input key={value} type="search" name="q" defaultValue={value} aria-label={label} placeholder={placeholder}
        autoComplete="off" enterKeyHint="search" maxLength={120} />
      <button type="submit" aria-label={label} title={label}><Search size={18} aria-hidden /></button>
    </form>
  );
}
