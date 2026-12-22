"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The display language of the visitor: a button with the flag of the current language that opens the list of the
// languages (flag + name in its own language + a check on the current one). The choice stays in localStorage.
import { useEffect, useRef, useState } from "react";
import { LANGUAGE_KEY, LANGUAGES } from "./language";
import { Flag } from "./source-menu";

/** The flag shown for each language of text.ts. */
const FLAGS: Record<string, string> = {
  en: "GB", fr: "FR", ar: "SA", de: "DE", nl: "NL", sv: "SE", da: "DK", nb: "NO",
  fi: "FI", es: "ES", pt: "PT", it: "IT", ru: "RU", pl: "PL", tr: "TR",
};

const ChevronIcon = ({ open }: { open: boolean }) => (
  <svg viewBox="0 0 24 24" className={`kit-language-chevron${open ? " open" : ""}`} fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);
const CheckIcon = () => (
  <svg viewBox="0 0 24 24" className="kit-language-check" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m5 12 5 5L20 7" />
  </svg>
);

/** className: the same as the ModeToggle next to it (default: the round button of the kit). */
export function LanguageMenu({ t, className }: { t: { displayLanguage: string }; className?: string }) {
  const [language, setLanguage] = useState("en");
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLSpanElement>(null);
  useEffect(() => setLanguage(document.documentElement.lang || "en"), []);
  useEffect(() => {
    if (!open) return;
    const away = (event: MouseEvent | TouchEvent) => {
      if (box.current && !box.current.contains(event.target as Node)) setOpen(false);
    };
    const key = (event: KeyboardEvent) => { if (event.key === "Escape") setOpen(false); };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    window.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("touchstart", away);
      window.removeEventListener("keydown", key);
    };
  }, [open]);
  function change(next: string) {
    if (next === language) {
      setOpen(false);
      return;
    }
    setLanguage(next);
    try {
      localStorage.setItem(LANGUAGE_KEY, next);
    } catch {
      return; // no storage: the choice cannot stay
    }
    window.location.reload(); // the titles of the catalogs come in the new language too
  }
  const current = LANGUAGES[language] ?? language;
  return (
    <span ref={box} className="kit-language">
      <button
        type="button" className={`${className ?? "kit-mode"} kit-language-btn`} title={t.displayLanguage}
        aria-haspopup="listbox" aria-expanded={open} aria-label={`${t.displayLanguage}: ${current}`}
        onClick={() => setOpen((was) => !was)}
      >
        <span className="kit-language-face">
          <Flag code={FLAGS[language] ?? ""} />
          <ChevronIcon open={open} />
        </span>
      </button>
      {open && (
        <ul role="listbox" aria-label={t.displayLanguage} className="kit-language-menu">
          {Object.entries(LANGUAGES).map(([code, name]) => (
            <li key={code}>
              <button
                type="button" role="option" aria-selected={code === language} onClick={() => change(code)}
                className={`kit-language-item${code === language ? " on" : ""}`}
              >
                <Flag code={FLAGS[code] ?? ""} />
                <span lang={code} className="min-w-0 flex-1 truncate text-start">{name}</span>
                {code === language && <CheckIcon />}
              </button>
            </li>
          ))}
        </ul>
      )}
    </span>
  );
}
