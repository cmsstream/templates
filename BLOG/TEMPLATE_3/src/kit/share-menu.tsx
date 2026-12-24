"use client";
// KIT: shared by all templates. Edit in TEMPLATES/kit, then run `node sync-kit.mjs`.
// The share button: it opens the list of the social networks (icon + name) and "Copy link" (share.ts). The list is a
// popover of the browser: it shows above the ads, the bars and the dialogs, and a parent never cuts it.
// Only <span> around the buttons: the menu can stay in a <p>.
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { copyText, NETWORKS, shareAddress, type Network, type ShareWords } from "./share";

const GAP = 8; // px between the button, the list and the sides of the screen
const OPEN_AFTER = 900; // ms: the visitor reads "copied" first. More than 1 second: Safari refuses the new tab

const line = { fill: "none", stroke: "currentColor", strokeWidth: 2, strokeLinecap: "round", strokeLinejoin: "round" } as const;
const ICONS: Record<string, React.ReactNode> = {
  whatsapp: <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 0 1-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 0 1-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 0 1 2.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0 0 12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 0 0 5.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 0 0-3.48-8.413Z" />,
  facebook: <path d="M9.198 21.5h4v-8.01h3.604l.396-3.98h-4V7.5a1 1 0 0 1 1-1h3v-4h-3a5 5 0 0 0-5 5v2.01h-2l-.396 3.98h2.396v8.01Z" />,
  x: <path d="M18.901 1.153h3.68l-8.04 9.19L24 22.846h-7.406l-5.8-7.584-6.638 7.584H.474l8.6-9.83L0 1.154h7.594l5.243 6.932ZM17.61 20.644h2.039L6.486 3.24H4.298Z" />,
  telegram: <path transform="translate(-6.6 -7) scale(1.55)" d="M16.906 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z" />,
  reddit: (
    <>
      <path fillRule="evenodd" d="M12 8c5 0 9 2.9 9 6.6s-4 6.6-9 6.6-9-2.9-9-6.600S7 8 12 8ZM8.4 12a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.200Zm7.2 0a1.6 1.6 0 1 0 0 3.2 1.6 1.6 0 0 0 0-3.200ZM8.3 17.100c.9.9 2.2 1.3 3.7 1.300s2.8-.4 3.7-1.300l-.8-.8c-.7.6-1.7.9-2.9.9s-2.2-.3-2.9-.9Z" />
      <circle cx="3" cy="11.3" r="2.3" /><circle cx="21" cy="11.3" r="2.3" /><circle cx="17.3" cy="4" r="1.9" />
      <path d="m12 8.5 1.1-5.2 3.6.8" fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" />
    </>
  ),
  pinterest: <path d="M12.017 0C5.396 0 .029 5.367.029 11.987c0 5.079 3.158 9.417 7.618 11.162-.105-.949-.199-2.403.041-3.439.219-.937 1.406-5.957 1.406-5.957s-.359-.72-.359-1.781c0-1.663.967-2.911 2.168-2.911 1.024 0 1.518.769 1.518 1.688 0 1.029-.653 2.567-.992 3.992-.285 1.193.6 2.165 1.775 2.165 2.128 0 3.768-2.245 3.768-5.487 0-2.861-2.063-4.869-5.008-4.869-3.41 0-5.409 2.562-5.409 5.199 0 1.033.394 2.143.889 2.741.099.12.112.225.085.345-.09.375-.293 1.199-.334 1.363-.053.225-.172.271-.401.165-1.495-.69-2.433-2.878-2.433-4.646 0-3.776 2.748-7.252 7.92-7.252 4.158 0 7.392 2.967 7.392 6.923 0 4.135-2.607 7.462-6.233 7.462-1.214 0-2.354-.629-2.758-1.379l-.749 2.848c-.269 1.045-1.004 2.352-1.498 3.146 1.123.345 2.306.535 3.55.535 6.607 0 11.985-5.365 11.985-11.987C23.97 5.39 18.592.026 11.985.026L12.017 0z" />,
  tiktok: <path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" />,
  instagram: <><rect x="2.5" y="2.5" width="19" height="19" rx="5.5" {...line} /><circle cx="12" cy="12" r="4.5" {...line} /><circle cx="17.5" cy="6.5" r="1.3" /></>,
  youtube: <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />,
  discord: <path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" />,
  copy: <g {...line}><path d="M10 13a5 5 0 0 0 7.5.5l3-3a5 5 0 0 0-7-7l-1.7 1.7" /><path d="M14 11a5 5 0 0 0-7.5-.5l-3 3a5 5 0 0 0 7 7l1.7-1.7" /></g>,
  done: <path d="m5 12 5 5L20 7" {...line} />,
};
export const Tile = ({ id }: { id: string }) => (
  <span className="kit-share-tile" data-network={id} aria-hidden="true">
    <svg viewBox="0 0 24 24" fill="currentColor">{ICONS[id]}</svg>
  </span>
);

type Note = { network?: Network; copied: boolean };

/** title: the name of the page (default: the title of the document). className: the button of the template next to it
    (default: the round button of the kit). compact: only the icon. */
export function ShareMenu({ t, title, className, compact = false }: { t: ShareWords; title?: string; className?: string; compact?: boolean }) {
  const [open, setOpen] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  const [page, setPage] = useState({ address: "", title: "", dir: "ltr" });
  const box = useRef<HTMLSpanElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLSpanElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const withKeyboard = useRef(false);
  const id = useId();

  const close = useCallback((focus = false) => {
    clearTimeout(timer.current);
    setOpen(false);
    setNote(null);
    if (focus) button.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => () => clearTimeout(timer.current), []);

  /** Under the button, else above it, else over it: always complete on the screen. */
  const place = useCallback(() => {
    const list = panel.current, from = button.current?.getBoundingClientRect();
    if (!list || !from) return;
    const width = document.documentElement.clientWidth, height = window.innerHeight;
    if (from.bottom <= 0 || from.top >= height || !from.width) return close(); // the button left the screen
    const { offsetWidth: w, offsetHeight: h } = list;
    const under = from.bottom + GAP, above = from.top - GAP - h;
    const top = under + h + GAP <= height ? under : above >= GAP ? above : height - GAP - h;
    const left = page.dir === "rtl" ? from.right - w : from.left;
    list.style.top = `${Math.max(GAP, top)}px`;
    list.style.left = `${Math.max(GAP, Math.min(left, width - GAP - w))}px`;
  }, [close, page.dir]);

  useLayoutEffect(() => {
    if (!open) return;
    try {
      panel.current?.showPopover?.(); // a browser without popovers: the list is position: fixed (theme.css)
    } catch {
      // it is open already
    }
    place();
    if (withKeyboard.current) panel.current?.querySelector<HTMLElement>("a, button")?.focus({ preventScroll: true });
  }, [open, place]);
  useLayoutEffect(() => {
    if (!open) return;
    place(); // the message changes the height
    if (note && !note.copied) field.current?.select();
  }, [open, note, place]);

  useEffect(() => {
    if (!open) return;
    const away = (event: Event) => {
      if (!box.current?.contains(event.target as Node)) close();
    };
    // First of all listeners (capture): the keys of the list do not turn the pages of a reader or close a dialog.
    const key = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        close(true);
        return;
      }
      if (!panel.current?.contains(event.target as Node)) return;
      event.stopPropagation();
      if (event.target === field.current) return;
      const items = [...panel.current.querySelectorAll<HTMLElement>(".kit-share-item")];
      const at = items.indexOf(event.target as HTMLElement);
      const next = { ArrowDown: at + 1, ArrowUp: at - 1, Home: 0, End: items.length - 1 }[event.key];
      if (next === undefined) return;
      event.preventDefault();
      items.at(next % items.length)?.focus();
    };
    document.addEventListener("mousedown", away);
    document.addEventListener("touchstart", away);
    document.addEventListener("focusin", away);
    window.addEventListener("keydown", key, true);
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    return () => {
      document.removeEventListener("mousedown", away);
      document.removeEventListener("touchstart", away);
      document.removeEventListener("focusin", away);
      window.removeEventListener("keydown", key, true);
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
    };
  }, [open, close, place]);

  function toggle(event: React.MouseEvent) {
    if (open) return close();
    const site = (window as unknown as { __SITE__?: { host?: string } }).__SITE__; // published: the domain from the CMS
    withKeyboard.current = event.detail === 0;
    setPage({
      address: shareAddress(window.location.href, site?.host), title: title || document.title, dir: document.documentElement.dir || "ltr",
    });
    setOpen(true);
  }

  async function copy(network?: Network) {
    clearTimeout(timer.current);
    const list = panel.current;
    if (!list) return;
    const copied = await copyText(page.address, list);
    if (!list.isConnected) return; // closed in the meantime
    setNote({ network, copied });
    if (!copied) return;
    timer.current = setTimeout(() => {
      if (!network) return setNote(null);
      const tab = window.open(network.home, "_blank"); // blocked: the link "Open …" stays in the message
      if (tab) tab.opener = null;
    }, network ? OPEN_AFTER : 2500);
  }

  const copiedLink = !!note?.copied && !note.network;
  return (
    <span ref={box} className="kit-share">
      <button
        ref={button} type="button" className={className ?? "kit-mode"} onClick={toggle} aria-expanded={open} aria-controls={open ? id : undefined}
        aria-label={compact ? t.share : undefined} title={compact ? t.share : undefined}
      >
        <span className="kit-share-face">
          <svg viewBox="0 0 24 24" {...line} aria-hidden="true">
            <circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path d="m8.6 13.5 6.8 4M15.4 6.500l-6.8 4" />
          </svg>
          {!compact && <span>{t.share}</span>}
        </span>
      </button>
      {open && (
        <span ref={panel} id={id} popover="manual" role="group" aria-label={t.share} dir={page.dir} className="kit-share-menu">
          <button type="button" className="kit-share-item kit-share-copy" onClick={() => copy()}>
            <Tile id={copiedLink ? "done" : "copy"} /><span>{copiedLink ? t.linkCopied : t.copyLink}</span>
          </button>
          {NETWORKS.map((network) => (network.link ? (
            <a
              key={network.id} className="kit-share-item" href={network.link(page.address, page.title)} target="_blank" rel="noopener noreferrer"
              onClick={() => close()}
            >
              <Tile id={network.id} /><span>{network.name}</span>
            </a>
          ) : (
            <button key={network.id} type="button" className="kit-share-item" onClick={() => copy(network)}>
              <Tile id={network.id} /><span>{network.name}</span>
            </button>
          )))}
          <span role="status" className="kit-share-note">
            {note?.copied && (note.network ? t.copiedFor.replace("{network}", note.network.name) : <span className="sr-only">{t.linkCopied}</span>)}
            {note && !note.copied && t.copyByHand}
          </span>
          {note && !note.copied && <input ref={field} className="kit-share-field" readOnly dir="ltr" value={page.address} aria-label={t.copyLink} />}
          {note?.network && (
            <a className="kit-share-open" href={note.network.home} target="_blank" rel="noopener noreferrer" onClick={() => close()}>
              {t.openNetwork.replace("{network}", note.network.name)}
            </a>
          )}
        </span>
      )}
    </span>
  );
}
