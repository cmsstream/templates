"use client";
import { useState } from "react";
import { useT } from "@/lib/use-t";

/** A long text: three lines, then "show more". */
export function ClampText({ text }: { text: string }) {
  const { t } = useT();
  const [open, setOpen] = useState(false);
  const long = text.length > 220;
  return (
    <div>
      <p className={`whitespace-pre-line break-words text-sm leading-relaxed text-foreground/90 ${long && !open ? "line-clamp-3" : ""}`} dir="auto">{text}</p>
      {long && (
        <button type="button" onClick={() => setOpen(!open)} aria-expanded={open} className="mt-1 inline-flex min-h-9 items-center text-sm font-bold text-muted-foreground hover:text-foreground">
          {open ? t.showLess : t.showMore}
        </button>
      )}
    </div>
  );
}
