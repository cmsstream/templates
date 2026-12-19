"use client";
import { useEffect, useRef, useState } from "react";

/** A long text that folds to a few lines. The button shows only if the text is really longer. */
export function Fold({ text, more, less, lines = 4 }: { text: string; more: string; less: string; lines?: number }) {
  const [open, setOpen] = useState(false);
  const [long, setLong] = useState(true);
  const box = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    const element = box.current;
    if (element && !open) setLong(element.scrollHeight > element.clientHeight + 1);
  }, [text, open]);
  return (
    <div className="lb-fold">
      <p ref={box} className="lb-fold-text" dir="auto" data-open={open} style={{ ["--lines" as string]: lines }}>{text}</p>
      {(long || open) && <button type="button" className="lb-link" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? less : more}</button>}
    </div>
  );
}
