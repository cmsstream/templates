"use client";
import { Check, Flag, Share2 } from "lucide-react";
import Link from "@/components/link";
import { useEffect, useRef, useState } from "react";
import { SaveButton } from "./save-button";
import { useHistory } from "@/lib/history";
import { useT } from "@/lib/use-t";

const button = "inline-flex min-h-11 items-center gap-2 rounded-[var(--r)] border border-border bg-secondary px-3.5 text-sm font-semibold hover:bg-card md:min-h-10";

/** Save, share (native share, or copy the link) and report. */
export function TitleActions({ item, reportHref }: { item: { id: string; title: string; poster: string }; reportHref: string }) {
  const { t } = useT();
  const [copied, setCopied] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function share() {
    const data = { title: item.title, url: location.href };
    try {
      if (navigator.share) { await navigator.share(data); return; }
      await navigator.clipboard.writeText(data.url);
      setCopied(true);
      clearTimeout(timer.current);
      timer.current = setTimeout(() => setCopied(false), 2500);
    } catch {
      // the visitor closed the share sheet, or the browser blocks the clipboard
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <SaveButton item={item} variant="full" />
      <button type="button" onClick={share} className={button}>
        {copied ? <Check className="size-4" aria-hidden="true" /> : <Share2 className="size-4" aria-hidden="true" />}
        {t.share}
      </button>
      <Link href={reportHref} className={button}><Flag className="size-4" aria-hidden="true" />{t.report}</Link>
      <span role="status" className="text-sm text-muted-foreground">{copied ? t.linkCopied : ""}</span>
    </div>
  );
}

/** The title is added to the history of this browser when the page opens. */
export function HistoryMark({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { add } = useHistory();
  useEffect(() => { add({ id, title, poster, path: `/title/${id}` }); }, [add, id, title, poster]);
  return null;
}
