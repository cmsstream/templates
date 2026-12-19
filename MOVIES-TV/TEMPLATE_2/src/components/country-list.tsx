"use client";
import Link from "next/link";
import { useRef, useState } from "react";

type Entry = { code: string; name: string };

/** A typographic list of countries. A still shows while a name has the pointer or the focus. */
export function CountryList({ entries, label }: { entries: Entry[]; label: string }) {
  const cache = useRef(new Map<string, { src: string; name: string } | null>());
  const [shown, setShown] = useState<{ src: string; name: string } | null>(null);
  const latest = useRef("");

  async function show(code: string) {
    latest.current = code;
    if (!cache.current.has(code)) {
      const found = await fetch(`/api/mag?country=${code}`).then((r) => (r.ok ? r.json() : null)).catch(() => null);
      cache.current.set(code, found?.src ? found : null);
    }
    if (latest.current === code) setShown(cache.current.get(code) ?? null);
  }

  return (
    <div className="mag-countries">
      <nav aria-label={label} className="mag-country-list">
        {entries.map((e) => (
          <Link key={e.code} href={`/country/${e.code}`} onMouseEnter={() => show(e.code)} onFocus={() => show(e.code)}>{e.name}</Link>
        ))}
      </nav>
      <div className="mag-country-still" aria-hidden="true">
        <span className="mag-still" style={{ aspectRatio: "16/9" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          {shown && <img src={shown.src} alt="" width={1280} height={720} />}
        </span>
        <p className="mag-small-caps" style={{ marginTop: "0.6rem", minHeight: "1.2em" }} dir="auto">{shown?.name}</p>
      </div>
    </div>
  );
}
