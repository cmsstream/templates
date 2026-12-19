"use client";
// The block of text tag links below the header. On phones it shows two lines and a "more" control.
import { useId, useState } from "react";

export function TagStrip({ children, more, less }: { children: React.ReactNode; more: string; less: string }) {
  const [open, setOpen] = useState(false);
  const id = useId();
  return (
    <div className="xv-tagstrip" data-open={open}>
      <ul id={id} className="xv-tags">{children}</ul>
      <button type="button" className="xv-more" aria-expanded={open} aria-controls={id} onClick={() => setOpen((v) => !v)}>
        {open ? less : more}
      </button>
    </div>
  );
}
