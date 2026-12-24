// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The share menu (share-menu.tsx): the networks, the address that goes out and the copy of the link.
import type { Words } from "./text";

const WORDS = ["share", "copyLink", "linkCopied", "copiedFor", "openNetwork", "copyByHand"] as const;
export type ShareWords = Pick<Words, (typeof WORDS)[number]>;
/** Only the words of the menu: a page of the server build does not send all the words to the browser. */
export const shareWords = (t: Words) => Object.fromEntries(WORDS.map((key) => [key, t[key]])) as ShareWords;

export type Network = {
  id: string; name: string;
  /** The page of the network that shares an address. */
  link?: (address: string, title: string) => string;
  /** The network has no such page: the link is copied, then this page opens. */
  home?: string;
};
const q = encodeURIComponent;
export const NETWORKS: Network[] = [
  { id: "whatsapp", name: "WhatsApp", link: (address, title) => `https://wa.me/?text=${q(`${title}\n${address}`)}` },
  { id: "facebook", name: "Facebook", link: (address) => `https://www.facebook.com/sharer/sharer.php?u=${q(address)}` },
  { id: "x", name: "X", link: (address, title) => `https://x.com/intent/post?url=${q(address)}&text=${q(title)}` },
  { id: "telegram", name: "Telegram", link: (address, title) => `https://t.me/share/url?url=${q(address)}&text=${q(title)}` },
  { id: "reddit", name: "Reddit", link: (address, title) => `https://www.reddit.com/submit?url=${q(address)}&title=${q(title)}` },
  { id: "pinterest", name: "Pinterest", link: (address, title) => `https://www.pinterest.com/pin/create/button/?url=${q(address)}&description=${q(title)}` },
  { id: "tiktok", name: "TikTok", home: "https://www.tiktok.com/" },
  { id: "instagram", name: "Instagram", home: "https://www.instagram.com/" },
  { id: "youtube", name: "YouTube", home: "https://www.youtube.com/" },
  { id: "discord", name: "Discord", home: "https://discord.com/channels/@me" },
];

/** The parts of an address that choose the page (episode, season, reader). All others stay out: tracking, previews of the CMS. */
const PAGE_PARAMS = ["anime", "s", "e", "season", "ep", "episode", "read"];

/** The clean public address of a page. host: the domain of the website from the CMS (published websites). */
export function shareAddress(href: string, host?: string): string {
  const url = new URL(href);
  const kept = PAGE_PARAMS.flatMap((name) => {
    const value = url.searchParams.get(name);
    // Anime: "ep" is the number, and the app adds the same episode as an ID of its video source.
    return value && !(name === "episode" && url.searchParams.has("ep")) ? [`${name}=${q(value)}`] : [];
  });
  const path = url.pathname.replace(/\/+$/, "") || "/";
  return `${host ? `https://${host}` : url.origin}${path}${kept.length ? `?${kept.join("&")}` : ""}`;
}

/** Copies a text. inside: an element of the open menu, for the old way (browsers that refuse the clipboard). False: not copied. */
export async function copyText(text: string, inside: HTMLElement): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const before = document.activeElement as HTMLElement | null;
    const field = document.createElement("textarea");
    field.value = text;
    field.readOnly = true;
    field.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px";
    inside.append(field);
    try {
      field.select();
      return document.execCommand("copy");
    } catch {
      return false;
    } finally {
      field.remove();
      before?.focus({ preventScroll: true });
    }
  }
}
