"use client";
import { useSite } from "@/components/site-context";
import { myWords } from "@/lib/words";

export default function NotFound() {
  const { t, language } = useSite();
  const w = myWords(language);
  return (
    <div className="xv-empty">
      <h1 className="xv-h1">{t.lost}</h1>
      <p><a href="/">{t.goHome}</a> · <a href="/tags">{w.allTags}</a></p>
    </div>
  );
}
