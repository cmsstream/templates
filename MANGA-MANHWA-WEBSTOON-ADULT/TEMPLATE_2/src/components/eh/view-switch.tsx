"use client";
// The four display modes: they are links (the mode is in the address); a click also saves the mode in a cookie.
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { VIEW_COOKIE, VIEWS, viewLabel, type View } from "@/lib/gallery";
import { myWords } from "@/lib/words";

export function ViewSwitch({ view, hrefs }: { view: View; hrefs: Record<View, string> }) {
  const { language } = useSite();
  const m = myWords(language);
  return (
    <nav className="eh-views" aria-label={m.display}>
      <span>{m.display}:</span>
      {VIEWS.map((v) => (
        <Link key={v} href={hrefs[v]} prefetch={false} aria-current={v === view ? "true" : undefined}
          onClick={() => { document.cookie = `${VIEW_COOKIE}=${v}; path=/; max-age=31536000; samesite=lax`; }}>
          {viewLabel(m, v)}
        </Link>
      ))}
    </nav>
  );
}
