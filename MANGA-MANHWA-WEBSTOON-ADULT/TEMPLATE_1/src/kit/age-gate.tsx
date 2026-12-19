"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// For 18+ websites: the visitor confirms the age before the page shows. The answer stays 30 days.
import { useEffect, useRef, useState } from "react";

export type AgeWords = { adultTitle: string; adultText: string; enter: string; leave: string };

export function AgeGate({ t }: { t: AgeWords }) {
  const [open, setOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);
  useEffect(() => setOpen(!document.cookie.split("; ").includes("adult=1")), []);
  useEffect(() => {
    if (!open) return;
    const page = [...document.body.children].filter((part) => !part.classList.contains("kit-gate"));
    page.forEach((part) => part.setAttribute("inert", ""));
    button.current?.focus();
    return () => page.forEach((part) => part.removeAttribute("inert"));
  }, [open]);
  if (!open) return null;
  const enter = () => {
    document.cookie = "adult=1; path=/; max-age=2592000; samesite=lax";
    setOpen(false);
  };
  return (
    <div className="kit-gate" role="dialog" aria-modal="true" aria-labelledby="kit-gate-title">
      <div>
        <h1 id="kit-gate-title">{t.adultTitle}</h1>
        <p>{t.adultText}</p>
        <div className="kit-actions">
          <button ref={button} className="kit-button" onClick={enter}>{t.enter}</button>
          <a className="kit-button kit-quiet" href="https://www.google.com">{t.leave}</a>
        </div>
      </div>
    </div>
  );
}
