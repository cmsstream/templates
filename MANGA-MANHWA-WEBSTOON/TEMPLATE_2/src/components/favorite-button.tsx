"use client";
// Add to library = the favorite mechanism of the kit (kit/favorites.ts).
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";
import { myWords } from "@/lib/words";

export function FavoriteButton({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { language } = useSite();
  const w = myWords(language);
  const { has, toggle } = useFavorites();
  const on = has(id);
  return (
    <button type="button" className="dex-btn !min-h-10" aria-pressed={on} onClick={() => toggle({ id, title, poster })}>
      {on ? <BookmarkCheck size={15} aria-hidden="true" /> : <Bookmark size={15} aria-hidden="true" />}
      {on ? w.inLibrary : w.addLibrary}
    </button>
  );
}
