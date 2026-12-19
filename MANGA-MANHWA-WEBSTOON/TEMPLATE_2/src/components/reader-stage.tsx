"use client";
// The stage of the reader: one component with a typed `pages` prop (the addresses of the page pictures).
// Today the list is empty and the stage shows an honest "no source yet" state that still follows the settings.
import { ImageOff } from "lucide-react";

export type PageStyle = "single" | "double" | "strip";
export type Fit = "width" | "height";
export type Direction = "ltr" | "rtl";
export type ReaderSettings = { style: PageStyle; fit: Fit; dir: Direction; hideHeader: boolean };

export function ReaderStage({ pages, index, settings, emptyText, summary }:
  { pages: string[]; index: number; settings: ReaderSettings; emptyText: string; summary: string }) {
  const { style, fit, dir } = settings;
  const frame = fit === "height" ? "h-[calc(100dvh-7rem)] w-auto max-w-full" : "w-full max-w-[44rem]";
  const count = style === "double" ? 2 : 1;

  if (!pages.length) {
    return (
      <div className="flex min-h-[calc(100dvh-6rem)] flex-col items-center justify-center gap-4 p-4" data-style={style} data-fit={fit} data-dir={dir}>
        <div className={`flex w-full justify-center gap-1 ${dir === "rtl" ? "flex-row-reverse" : ""}`} aria-hidden="true">
          {Array.from({ length: count }, (_, i) => (
            <div key={i} className={`${frame} ${style === "strip" ? "aspect-[1/2.4]" : "aspect-[2/3]"} flex-none rounded-md border-2 border-dashed border-border bg-card/40`}
              style={style === "double" && fit === "width" ? { maxWidth: "22rem" } : undefined} />
          ))}
        </div>
        <p className="flex items-center gap-2 text-center text-sm" role="status"><ImageOff size={16} aria-hidden="true" />{emptyText}</p>
        <p className="text-center text-[11px] text-muted-foreground">{summary}</p>
      </div>
    );
  }

  const shown = style === "strip" ? pages : pages.slice(index, index + count);
  return (
    <div className={`flex min-h-[calc(100dvh-6rem)] justify-center p-2 ${style === "strip" ? "flex-col items-center" : `items-start ${dir === "rtl" ? "flex-row-reverse" : ""}`}`}>
      {shown.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- plain image
        <img key={src} src={src} alt={`${index + i + 1}`} loading={i === 0 ? "eager" : "lazy"}
          className={fit === "height" && style !== "strip" ? "max-h-[calc(100dvh-7rem)] w-auto" : "h-auto w-full max-w-[56rem]"} />
      ))}
    </div>
  );
}
