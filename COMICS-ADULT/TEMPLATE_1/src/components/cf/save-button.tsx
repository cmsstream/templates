"use client";
import { Heart } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";

/** Save a series in the list of this browser. */
export function SaveButton({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { t } = useSite();
  const { has, toggle } = useFavorites();
  const on = has(id);
  return (
    <button type="button" className="cf-btn" aria-pressed={on} onClick={() => toggle({ id, title, poster })}>
      <Heart size={18} aria-hidden fill={on ? "currentColor" : "none"} />
      {on ? t.removeFavorite : t.addFavorite}
    </button>
  );
}
