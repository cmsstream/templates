"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// "Install app": a button for the bar of the template, and a notification on phones. Both show only where the website can
// be installed, and never in the installed app. The page needs INSTALL_SCRIPT in <head> and <link rel="manifest">
// (install.ts, worker/src/app.ts).
import { useEffect, useId, useRef, useState } from "react";
import { installWay, phoneOf, type InstallWay } from "./install";
import type { Words } from "./text";

type Offer = Event & { prompt(): Promise<unknown> };
type Page = Window & { __INSTALL__?: Offer | null };
type Device = Navigator & { standalone?: boolean; getInstalledRelatedApps?(): Promise<unknown[]> };
export type InstallWords = Pick<Words, "installApp" | "installShare" | "installAdd" | "installMenu" | "installMenuAdd" | "close">;

const INSTALLED = "kit-installed"; // localStorage: installed from this browser
const CLOSED = "kit-install-closed"; // sessionStorage: the visitor closed the notification in this visit
const WAIT = 1000; // ms: after the first tap, Chrome can still send its offer
const line = { width: 20, height: 20, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;

/** The storage of the browser can be closed (private windows): then nothing is kept. */
function keep(store: "localStorage" | "sessionStorage", name: string, value?: string | null) {
  try {
    if (value === undefined) return window[store].getItem(name);
    if (value === null) window[store].removeItem(name);
    else window[store].setItem(name, value);
  } catch {
    // no storage
  }
  return null;
}

/** Is the app on this phone, when the website is open in the browser? An iPhone does not say it. */
async function onThisPhone() {
  const device = navigator as Device;
  if (!device.getInstalledRelatedApps) return keep("localStorage", INSTALLED) === "1";
  return (await device.getInstalledRelatedApps().catch(() => [])).length > 0;
}

function useInstall() {
  const [way, setWay] = useState<InstallWay>("");
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const page = window as Page;
    const app = window.matchMedia("(display-mode: standalone)");
    let gone = false, found = false;
    const look = () => {
      if (gone) return;
      if (page.__INSTALL__) { // the browser offers it: it is not installed (or not any more)
        found = false;
        keep("localStorage", INSTALLED, null);
      }
      setWay(installWay(navigator, found || app.matches || (navigator as Device).standalone === true, !!page.__INSTALL__));
    };
    const done = () => {
      page.__INSTALL__ = null;
      found = true;
      keep("localStorage", INSTALLED, "1");
      look();
    };
    void onThisPhone().then((yes) => {
      found = found || yes;
      look();
    });
    window.addEventListener("kit-install", look);
    window.addEventListener("appinstalled", done);
    app.addEventListener("change", look);
    return () => {
      gone = true;
      window.removeEventListener("kit-install", look);
      window.removeEventListener("appinstalled", done);
      app.removeEventListener("change", look);
    };
  }, []);

  /** The dialog of the browser; else the steps. true: the dialog of the browser was open. */
  async function install() {
    const page = window as Page;
    if (way === "android" && !page.__INSTALL__) {
      await new Promise<void>((next) => {
        const timer = setTimeout(next, WAIT);
        window.addEventListener("kit-install", () => { clearTimeout(timer); next(); }, { once: true });
      });
    }
    const offer = page.__INSTALL__;
    if (!offer) {
      if (dialog.current && !dialog.current.open) dialog.current.showModal();
      return false;
    }
    page.__INSTALL__ = null; // the browser permits one use; it sends a new one if the visitor can install later
    await offer.prompt().catch(() => undefined);
    window.dispatchEvent(new Event("kit-install")); // the button and the notification look again
    return true;
  }
  return { way, install, dialog };
}

function Steps({ t, dialog }: { t: InstallWords; dialog: React.RefObject<HTMLDialogElement | null> }) {
  const title = useId();
  const android = typeof navigator !== "undefined" && phoneOf(navigator) === "android";
  return (
    <dialog
      ref={dialog} className="kit-install" aria-labelledby={title}
      onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
    >
      <div className="kit-install-box">
        <h2 id={title}>{t.installApp}</h2>
        <ol>
          <li>
            <svg {...line} aria-hidden="true">
              <path d={android ? "M12 5h.01M12 12h.01M12 19h.01" : "M12 15V3M8 7l4-4 4 4M7 11H5v10h14V11h-2"} strokeWidth={android ? 3.5 : 2} />
            </svg>
            <span>{android ? t.installMenu : t.installShare}</span>
          </li>
          <li>
            <svg {...line} aria-hidden="true"><rect x="4" y="4" width="16" height="16" rx="4" /><path d="M12 8.500v7M8.500 12h7" /></svg>
            <span>{android ? t.installMenuAdd : t.installAdd}</span>
          </li>
        </ol>
        <button type="button" onClick={() => dialog.current?.close()}>{t.close}</button>
      </div>
    </dialog>
  );
}

export function InstallButton({ t, className }: { t: InstallWords; className?: string }) {
  const { way, install, dialog } = useInstall();
  if (!way) return null;
  return (
    <>
      <button type="button" onClick={install} aria-label={t.installApp} title={t.installApp} className={className ?? "kit-mode"}>
        <svg {...line} aria-hidden="true"><path d="M12 3v11M8 10l4 4 4-4M5 17v2a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-2" /></svg>
      </button>
      <Steps t={t} dialog={dialog} />
    </>
  );
}

/** The notification: logo, "Download on your phone", the button. Only on phones and tablets, each time someone opens the
 *  website; after a close, not again in this visit. --kit-install-bottom: the height of the bar of the template. */
export function InstallNotice({ t, logo, className = "" }: { t: InstallWords & Pick<Words, "installOnPhone" | "installNow">; logo?: string; className?: string }) {
  const { way, install, dialog } = useInstall();
  const [closed, setClosed] = useState(true);
  useEffect(() => setClosed(!phoneOf(navigator) || keep("sessionStorage", CLOSED) === "1"), []);
  function close() {
    keep("sessionStorage", CLOSED, "1");
    setClosed(true);
  }
  if (!way || closed) return null;
  return (
    <>
      <section className={`kit-install-notice ${className}`} aria-label={t.installOnPhone}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {logo && <img src={logo} alt="" width={40} height={40} />}
        <p>{t.installOnPhone}</p>
        <button type="button" className="kit-install-now" onClick={async () => (await install()) && close()}>{t.installNow}</button>
        <button type="button" className="kit-install-close" onClick={close} aria-label={t.close}>
          <svg {...line} aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </section>
      <Steps t={t} dialog={dialog} />
    </>
  );
}
