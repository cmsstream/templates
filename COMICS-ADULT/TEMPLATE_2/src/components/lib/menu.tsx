"use client";
// A small button with a panel: closes with Escape, with a click outside and after a choice. Focus goes back to the button.
import { useCallback, useEffect, useId, useRef, useState } from "react";

type Props = {
  label: string; icon: React.ReactNode; children: React.ReactNode; text?: string; className?: string; panelClassName?: string;
  kind?: "menu" | "panel"; align?: "start" | "end"; direction?: "down" | "up"; buttonClassName?: string;
};

export function Menu({ label, icon, text, children, className, panelClassName, buttonClassName, kind = "menu", align = "end", direction = "down" }: Props) {
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const id = useId();

  const close = useCallback((back: boolean) => {
    setOpen(false);
    if (back) button.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const outside = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", outside);
    const first = root.current?.querySelector<HTMLElement>(kind === "menu" ? '[role^="menuitem"]' : "input, select, button, a");
    first?.focus({ preventScroll: true });
    return () => document.removeEventListener("pointerdown", outside);
  }, [open, kind]);

  function keys(event: React.KeyboardEvent) {
    if (event.key === "Escape") {
      event.stopPropagation();
      close(true);
      return;
    }
    if (kind !== "menu") return;
    const items = [...(root.current?.querySelectorAll<HTMLElement>('[role^="menuitem"]') ?? [])];
    const at = items.indexOf(document.activeElement as HTMLElement);
    const move = event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    if (move) {
      event.preventDefault();
      items[(at + move + items.length) % items.length]?.focus();
    } else if (event.key === "Home" || event.key === "End") {
      event.preventDefault();
      items[event.key === "Home" ? 0 : items.length - 1]?.focus();
    } else if (event.key === "Tab") setOpen(false);
  }

  return (
    <div ref={root} className={`lb-menu ${className ?? ""}`} onKeyDown={open ? keys : undefined}>
      <button
        ref={button} type="button" className={buttonClassName ?? "lb-btn"} aria-label={label} title={label}
        aria-haspopup={kind === "menu" ? "menu" : "dialog"} aria-expanded={open} aria-controls={open ? id : undefined}
        onClick={() => setOpen(!open)}
      >
        {icon}
        {text && <span className="lb-btn-text" dir="auto">{text}</span>}
      </button>
      {open && (
        <div
          id={id} role={kind === "menu" ? "menu" : "group"} aria-label={label}
          className={`lb-panel ${panelClassName ?? ""}`} data-align={align} data-direction={direction}
          onClick={kind === "menu" ? (event) => { if ((event.target as HTMLElement).closest('[role^="menuitem"]')) close(false); } : undefined}
        >
          {children}
        </div>
      )}
    </div>
  );
}
