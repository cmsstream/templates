"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// Dark/light switch of the visitor. "main" = the colors from the CMS; "other" = the opposite fixed palette (seo.ts).
import { useEffect, useState } from "react";

/** Put in <head>: it applies the choice before the page shows (no flash). */
export const MODE_SCRIPT =
  "try{if(localStorage.getItem('mode')==='other')document.documentElement.dataset.mode='other'}catch(e){}";

export type ModeWords = { lightMode: string; darkMode: string };

export function ModeToggle({ t, mainIsDark, className }: { t: ModeWords; mainIsDark: boolean; className?: string }) {
  const [other, setOther] = useState(false);
  useEffect(() => setOther(document.documentElement.dataset.mode === "other"), []);
  const dark = mainIsDark !== other;
  const label = dark ? t.lightMode : t.darkMode;
  function change() {
    const next = !other;
    setOther(next);
    if (next) document.documentElement.dataset.mode = "other";
    else delete document.documentElement.dataset.mode;
    try {
      localStorage.setItem("mode", next ? "other" : "main");
    } catch {
      // no storage: the choice is only for this page
    }
  }
  return (
    <button type="button" onClick={change} aria-label={label} title={label} className={className ?? "kit-mode"}>
      {dark ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      )}
    </button>
  );
}
