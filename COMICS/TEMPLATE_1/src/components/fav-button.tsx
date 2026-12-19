"use client";
import { Heart } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";

/** Save a series in this browser (no accounts). */
export function FavButton({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { t } = useSite();
  const { has, toggle } = useFavorites();
  const on = has(id);
  const label = on ? t.removeFavorite : t.addFavorite;
  return (
    <button type="button" className="cx-btn cx-btn-ghost" aria-pressed={on} title={label} onClick={() => toggle({ id, title, poster })}>
      <Heart size={18} fill={on ? "currentColor" : "none"} aria-hidden="true" />{label}
    </button>
  );
}
