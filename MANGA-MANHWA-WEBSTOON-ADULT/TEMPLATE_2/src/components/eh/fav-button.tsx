"use client";
import { Heart } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";

/** The favorites mechanism of the kit (stays in this browser). */
export function FavButton({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { t } = useSite();
  const { has, toggle } = useFavorites();
  const on = has(id);
  return (
    <button type="button" className="eh-btn" aria-pressed={on} onClick={() => toggle({ id, title, poster })}>
      <Heart size={13} aria-hidden="true" fill={on ? "currentColor" : "none"} />
      {on ? t.removeFavorite : t.addFavorite}
    </button>
  );
}
