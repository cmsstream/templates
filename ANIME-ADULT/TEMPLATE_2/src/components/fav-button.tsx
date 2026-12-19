"use client";
import { Heart } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";

/** Adds or removes a title in the list of the visitor. The list stays in this browser. */
export function FavButton({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { t } = useSite();
  const { has, toggle } = useFavorites();
  const on = has(id);
  return (
    <button type="button" className="cb-btn cb-ghost" aria-pressed={on} onClick={() => toggle({ id, title, poster })}>
      <Heart size={16} aria-hidden="true" fill={on ? "currentColor" : "none"} />
      {on ? t.removeFavorite : t.addFavorite}
    </button>
  );
}
