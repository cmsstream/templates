import { SearchX, WifiOff } from "lucide-react";
import Link from "@/components/link";
import type { T } from "@/lib/words";

/** The catalog does not answer: the frame stays, with a retry link. */
export function Unavailable({ t, retry, heading }: { t: T; retry: string; heading?: string }) {
  return (
    <div role="status" className="grid place-items-center gap-3 rounded-[var(--r)] border border-border bg-card px-4 py-14 text-center">
      {heading && <h1 className="sr-only" dir="auto">{heading}</h1>}
      <WifiOff className="size-9 text-muted-foreground" aria-hidden="true" />
      <p className="max-w-md text-sm text-muted-foreground">{t.noCatalog}</p>
      <Link href={retry} className="inline-flex min-h-11 items-center rounded-[var(--r)] bg-primary px-5 text-sm font-semibold text-primary-foreground">{t.retry}</Link>
    </div>
  );
}

/** No result: say what to do. */
export function Empty({ t, reset }: { t: T; reset?: string }) {
  return (
    <div className="grid place-items-center gap-2 rounded-[var(--r)] border border-dashed border-border px-4 py-14 text-center">
      <SearchX className="size-9 text-muted-foreground" aria-hidden="true" />
      <p className="text-base font-bold">{t.noResults}</p>
      <p className="max-w-md text-sm text-muted-foreground">{t.noResultsHint}</p>
      {reset && <Link href={reset} className="mt-1 inline-flex min-h-11 items-center rounded-[var(--r)] border border-border bg-secondary px-5 text-sm font-semibold hover:bg-card">{t.reset}</Link>}
    </div>
  );
}
