"use client";
import { useEffect, useRef, useState } from "react";
import { useWords } from "@/components/use-words";

/** A long text, cut to a few lines, with a read more button only when it is really cut. */
export function ExpandText({ text }: { text: string }) {
  const { w } = useWords();
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(false);
  const box = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const el = box.current;
    if (el) setLong(el.scrollHeight > el.clientHeight + 2);
  }, [text]);
  return (
    <div>
      <p ref={box} dir="auto" className={`leading-relaxed text-muted-foreground ${open ? "" : "line-clamp-4"}`}>{text || w.noDescription}</p>
      {(long || open) && (
        <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="mt-1 min-h-9 rounded-full px-1 text-sm font-bold underline">
          {open ? w.readLess : w.readMore}
        </button>
      )}
    </div>
  );
}
