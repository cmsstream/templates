// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The website as an app on the home screen (install-button.tsx has the button).

/** Put in <head>: the browser can offer the install before the app of the page starts; the button uses it later. */
export const INSTALL_SCRIPT =
  "addEventListener('beforeinstallprompt',function(e){e.preventDefault();window.__INSTALL__=e;dispatchEvent(new Event('kit-install'))})";

export type InstallWay = "" | "prompt" | "steps";
type Browser = { userAgent: string; maxTouchPoints: number };

/** How this browser installs the website. "prompt": its own dialog. "steps": the iPhone and the iPad, by hand in the
 *  share menu. "": it is installed, or the browser cannot (also the browsers inside Instagram, TikTok, ...). */
export function installWay({ userAgent, maxTouchPoints }: Browser, installed: boolean, offered: boolean): InstallWay {
  if (installed) return "";
  if (offered) return "prompt";
  const apple = /iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && maxTouchPoints > 1); // an iPad says "Macintosh"
  return apple && /Safari\//.test(userAgent) && !/Instagram|FBAN|FBAV|musical_ly|BytedanceWebview|Snapchat|Pinterest/.test(userAgent) ? "steps" : "";
}
