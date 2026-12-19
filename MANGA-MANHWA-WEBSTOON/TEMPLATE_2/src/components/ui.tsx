// Small pieces used on many pages. No client code here: they render on the server.
import Link from "@/components/link";
import { Star, Users } from "lucide-react";
import type { Title } from "@/catalog/types";
import { enumWord, type MyWords } from "@/lib/words";

/** Numbers and dates with the language of the website. */
export function formats(language: string) {
  const safe = (fn: () => string, fallback: string) => { try { return fn(); } catch { return fallback; } };
  return {
    compact: (n: number) => safe(() => new Intl.NumberFormat(language, { notation: "compact", maximumFractionDigits: 1 }).format(n), String(n)),
    decimal: (n: number) => safe(() => new Intl.NumberFormat(language, { maximumFractionDigits: 1, minimumFractionDigits: 1 }).format(n), n.toFixed(1)),
    date: (iso: string) => safe(() => new Intl.DateTimeFormat(language, { dateStyle: "medium", timeZone: "UTC" }).format(new Date(iso)), iso),
    country: (code: string) => safe(() => new Intl.DisplayNames(language, { type: "region" }).of(code) ?? code, code),
  };
}

/** The cover has a fixed ratio, so the page never jumps. Without an address, a calm block shows. */
export function Cover({ src, alt = "", ratio = "2 / 3", width = 230, height = 325, eager, className = "" }:
  { src: string; alt?: string; ratio?: string; width?: number; height?: number; eager?: boolean; className?: string }) {
  return (
    <span className={`dex-small relative block overflow-hidden bg-secondary ${className}`} style={{ aspectRatio: ratio }}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- plain image: the same everywhere
        <img src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async"
          className="absolute inset-0 h-full w-full object-cover" />
      )}
    </span>
  );
}

/** The country code of the original language, for example JP, KR, CN. */
export function CountryTag({ code, language }: { code: string; language: string }) {
  if (!code) return null;
  return <span className="dex-pill" title={formats(language).country(code)} lang="en">{code}</span>;
}

export function StatusDot({ status, w }: { status: string; w: MyWords }) {
  if (!status) return null;
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="dex-dot" data-s={status} aria-hidden="true" />
      <span>{enumWord(w, status)}</span>
    </span>
  );
}

/** Score and users, only when the catalog has them. */
export function Stats({ title, language, scoreLabel, usersLabel }: { title: Pick<Title, "score" | "popularity">; language: string; scoreLabel: string; usersLabel: string }) {
  const f = formats(language);
  if (title.score === null && title.popularity === null) return null;
  return (
    <span className="inline-flex items-center gap-2.5 text-[11px] text-muted-foreground">
      {title.score !== null && (
        <span className="inline-flex items-center gap-1" title={scoreLabel}>
          <Star size={12} aria-hidden="true" /><span className="sr-only">{scoreLabel}</span>{f.decimal(title.score / 10)}
        </span>
      )}
      {title.popularity !== null && (
        <span className="inline-flex items-center gap-1" title={usersLabel}>
          <Users size={12} aria-hidden="true" /><span className="sr-only">{usersLabel}</span>{f.compact(title.popularity)}
        </span>
      )}
    </span>
  );
}

export function TagLink({ name, kind = "tags", strong }: { name: string; kind?: "tags" | "genres"; strong?: boolean }) {
  return (
    <Link className="dex-pill" data-strong={strong ? "" : undefined} href={`/search?${kind}=${encodeURIComponent(name)}`}>{name}</Link>
  );
}

export const pageHref = (id: string, unit?: string) => `/title/${id}${unit ? `/${encodeURIComponent(unit)}` : ""}`;
