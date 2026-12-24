"use client";
// A row of plain text actions under the player. Also puts the video in the history of this browser.
import { Flag, Heart, Link2 } from "lucide-react";
import { useEffect, useState } from "react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";
import { ShareMenu } from "@/kit/share-menu";
import { useHistory } from "@/lib/history";
import { myWords } from "@/lib/words";

export function TitleActions({ id, name, poster, path, reportHref }: { id: string; name: string; poster: string; path: string; reportHref: string }) {
  const { t, language } = useSite();
  const w = myWords(language);
  const { has, toggle } = useFavorites();
  const { add } = useHistory();
  const [copied, setCopied] = useState(false);
  useEffect(() => add({ id, title: name, poster, path }), [add, id, name, poster, path]);
  const saved = has(id);
  async function copy() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  }
  return (
    <div className="xv-actions">
      <button type="button" aria-pressed={saved} onClick={() => toggle({ id, title: name, poster })}>
        <Heart size={14} aria-hidden fill={saved ? "currentColor" : "none"} />{saved ? t.removeFavorite : t.addFavorite}
      </button>
      <ShareMenu t={t} title={name} className="" />
      <button type="button" onClick={copy}><Link2 size={14} aria-hidden />{w.copyLink}</button>
      <a href={reportHref}><Flag size={14} aria-hidden />{t.report}</a>
      <span role="status" className="xv-meta" style={{ alignSelf: "center" }}>{copied ? w.copied : ""}</span>
    </div>
  );
}
