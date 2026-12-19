"use client";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";
import { myWords } from "@/lib/words";

/** Keeps the title in "my list" (this browser only). */
export function SaveButton({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { language } = useSite();
  const w = myWords(language);
  const { has, toggle } = useFavorites();
  const saved = has(id);
  return (
    <button type="button" className="btn" aria-pressed={saved} onClick={() => toggle({ id, title, poster })}>
      {saved ? w.savedShort : w.saveShort}
    </button>
  );
}
