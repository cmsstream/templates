"use client";
import Link from "@/components/link";
import type { ReaderSettings } from "@/lib/reader-settings";

export type ReaderPage = { src: string; width: number; height: number };

/**
 * The place of the chapter pictures. `pages` is empty today (no source yet): it shows an honest message.
 * A later task only has to give the pages.
 */
export function ReaderStage({ pages, settings, empty, backHref, backLabel, light }: {
  pages: ReaderPage[]; settings: ReaderSettings; empty: string; backHref: string; backLabel: string; light: boolean;
}) {
  if (pages.length === 0) {
    return (
      <div className={`mx-auto flex min-h-[55dvh] max-w-md flex-col items-center justify-center gap-3 p-6 text-center ${light ? "kit-on-media" : ""}`}>
        <p role="status" className="text-base">{empty}</p>
        <Link href={backHref} className="btn">{backLabel}</Link>
      </div>
    );
  }
  const style: React.CSSProperties =
    settings.fit === "width" ? { width: "100%", height: "auto" } : settings.fit === "height" ? { maxHeight: "100dvh", width: "auto", maxWidth: "100%" } : {};
  return (
    <ol className="m-0 mx-auto flex list-none flex-col items-center p-0" style={{ maxWidth: settings.fit === "original" ? undefined : `${settings.width}%` }}>
      {pages.map((page, i) => (
        <li key={page.src} className="max-w-full">
          <img src={page.src} alt="" width={page.width} height={page.height} loading={i < 2 ? "eager" : "lazy"} style={{ display: "block", margin: "0 auto", ...style }} />
        </li>
      ))}
    </ol>
  );
}
