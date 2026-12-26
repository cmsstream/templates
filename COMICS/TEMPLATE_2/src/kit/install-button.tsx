"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// "Install app": it shows only where the browser can install the website, and never in the installed app. The page
// needs INSTALL_SCRIPT in <head> and <link rel="manifest"> (install.ts, worker/src/app.ts).
import { useEffect, useId, useRef, useState } from "react";
import { installWay, type InstallWay } from "./install";
import type { Words } from "./text";

type Offer = Event & { prompt(): Promise<unknown> };
type Page = Window & { __INSTALL__?: Offer | null };
export type InstallWords = Pick<Words, "installApp" | "installShare" | "installAdd" | "close">;

const line = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

export function InstallButton({ t, className }: { t: InstallWords; className?: string }) {
  const [way, setWay] = useState<InstallWay>("");
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useId();

  useEffect(() => {
    const page = window as Page;
    const app = window.matchMedia("(display-mode: standalone)");
    const look = () => {
      const installed = app.matches || (navigator as Navigator & { standalone?: boolean }).standalone === true;
      setWay(installWay(navigator, installed, !!page.__INSTALL__));
    };
    const done = () => {
      page.__INSTALL__ = null;
      look();
    };
    look();
    window.addEventListener("kit-install", look);
    window.addEventListener("appinstalled", done);
    app.addEventListener("change", look);
    return () => {
      window.removeEventListener("kit-install", look);
      window.removeEventListener("appinstalled", done);
      app.removeEventListener("change", look);
    };
  }, []);

  async function install() {
    if (way === "steps") return dialog.current?.showModal();
    const page = window as Page;
    const offer = page.__INSTALL__;
    page.__INSTALL__ = null; // the browser permits one use; it sends a new one if the visitor can install later
    setWay("");
    await offer?.prompt().catch(() => undefined);
  }

  if (!way) return null;
  return (
    <>
      <button type="button" onClick={install} aria-label={t.installApp} title={t.installApp} className={className ?? "kit-mode"}>
        <svg {...line} aria-hidden="true"><path d="M12 3v11M8 10l4 4 4-4M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" /></svg>
      </button>
      {way === "steps" && (
        <dialog
          ref={dialog} className="kit-install" aria-labelledby={title}
          onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
        >
          <div className="kit-install-box">
            <h2 id={title}>{t.installApp}</h2>
            <ol>
              <li>
                <svg {...line} aria-hidden="true"><path d="M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2" /></svg>
                <span>{t.installShare}</span>
              </li>
              <li>
                <svg {...line} aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8.500v7M8.500 12h7" /></svg>
                <span>{t.installAdd}</span>
              </li>
            </ol>
            <button type="button" onClick={() => dialog.current?.close()}>{t.close}</button>
          </div>
        </dialog>
      )}
    </>
  );
}
