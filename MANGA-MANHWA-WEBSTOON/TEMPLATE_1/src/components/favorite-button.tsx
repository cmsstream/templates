"use client";
import { Heart } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";

export function FavoriteButton({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { t } = useSite();
  const { has, toggle } = useFavorites();
  const on = has(id);
  const label = on ? t.removeFavorite : t.addFavorite;
  return (
    <button type="button" onClick={() => toggle({ id, title, poster })} aria-pressed={on} aria-label={label} title={label}
      className="inline-grid size-12 shrink-0 place-items-center rounded-full border border-border bg-background hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[var(--brand)]">
      <Heart size={20} aria-hidden="true" fill={on ? "currentColor" : "none"} style={on ? { color: "var(--brand)" } : undefined} />
    </button>
  );
}
