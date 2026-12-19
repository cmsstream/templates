"use client";
// The menu icon. The drawer is plain markup (side-nav.tsx) that CSS shows when <html data-xv-menu> is set.
// From 1280px the drawer is a permanent sidebar and this button is hidden.
import { Menu, X } from "lucide-react";
import { usePathname, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

export function MenuControl({ label, close }: { label: string; close: string }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  const path = usePathname();
  const search = useSearchParams().toString();
  const shut = useCallback((back = false) => {
    setOpen(false);
    if (back) button.current?.focus();
  }, []);

  useEffect(() => shut(), [path, search, shut]);
  useEffect(() => {
    const root = document.documentElement;
    if (open) root.setAttribute("data-xv-menu", "");
    else root.removeAttribute("data-xv-menu");
    if (!open) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") shut(true); };
    const click = (e: Event) => { if ((e.target as Element).closest("#xv-side a")) shut(); };
    document.addEventListener("keydown", key);
    document.addEventListener("click", click);
    document.querySelector<HTMLElement>("#xv-side a")?.focus();
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("click", click);
      root.removeAttribute("data-xv-menu");
    };
  }, [open, shut]);

  return (
    <>
      <button ref={button} type="button" className="xv-icon xv-menu-btn" aria-expanded={open} aria-controls="xv-side"
        aria-label={open ? close : label} title={open ? close : label} onClick={() => setOpen((v) => !v)}>
        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
      </button>
      {open && <button type="button" className="xv-backdrop" aria-label={close} tabIndex={-1} onClick={() => shut(true)} />}
    </>
  );
}
