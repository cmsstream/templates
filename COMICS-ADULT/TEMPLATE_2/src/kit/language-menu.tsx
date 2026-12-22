"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The display language of the visitor: the select of the browser (phones show their own list) under a globe button.
import { useEffect, useState } from "react";
import { LANGUAGE_KEY, LANGUAGES } from "./language";

/** className: the same as the ModeToggle next to it. */
export function LanguageMenu({ t, className }: { t: { displayLanguage: string }; className?: string }) {
  const [language, setLanguage] = useState("en");
  useEffect(() => setLanguage(document.documentElement.lang || "en"), []);
  function change(next: string) {
    setLanguage(next);
    try {
      localStorage.setItem(LANGUAGE_KEY, next);
    } catch {
      return; // no storage: the choice cannot stay
    }
    window.location.reload(); // the titles of the catalogs come in the new language too
  }
  return (
    <span className={`${className ?? "kit-mode"} kit-language`} title={t.displayLanguage}>
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9s1.3-6.4 3.8-9z" />
      </svg>
      <select value={language} onChange={(event) => change(event.target.value)} aria-label={t.displayLanguage}>
        {Object.entries(LANGUAGES).map(([code, name]) => <option key={code} value={code} lang={code}>{name}</option>)}
      </select>
    </span>
  );
}
