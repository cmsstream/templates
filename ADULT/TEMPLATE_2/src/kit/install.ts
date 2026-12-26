// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The website as an app on the home screen (install-button.tsx has the button and the notification).

/** Put in <head>: the browser can offer the install before the app of the page starts; the button uses it later. */
export const INSTALL_SCRIPT =
  "addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__INSTALL__=e;dispatchEvent(new Event('kit-install'))})";

/** "prompt": the browser has its own dialog. "apple", "android": by hand, we show the steps. "": it is installed, or it
 *  is not possible here. */
export type InstallWay = "" | "prompt" | "apple" | "android";
type Browser = { userAgent: string; maxTouchPoints: number };

/** The browsers inside Instagram, TikTok, ... have no home screen. "; wv)": an Android app that shows a page. */
const INSIDE_APP = /Instagram|FBAN|FBAV|musical_ly|BytedanceWebview|Snapchat|Pinterest|; wv\)/;

export function phoneOf({ userAgent, maxTouchPoints }: Browser): "" | "apple" | "android" {
  if (/Android/.test(userAgent)) return "android";
  return /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1) ? "apple" : ""; // an iPad says "Macintosh"
}

/** How this browser installs the website. Chrome on Android offers its dialog only after some seconds and a tap:
 *  until then the steps, thus the visitor always sees the button. */
export function installWay(browser: Browser, installed: boolean, offered: boolean): InstallWay {
  if (installed) return "";
  if (offered) return "prompt";
  return INSIDE_APP.test(browser.userAgent) ? "" : phoneOf(browser);
}
