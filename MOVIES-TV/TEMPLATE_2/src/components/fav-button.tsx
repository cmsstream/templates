"use client";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";

/** Plain text button: saves the title in this browser. */
export function FavButton({ id, title, poster }: { id: string; title: string; poster: string }) {
  const { t } = useSite();
  const { has, toggle } = useFavorites();
  const on = has(id);
  return (
    <button type="button" aria-pressed={on} onClick={() => toggle({ id, title, poster })} className="mag-link mag-small-caps">
      {on ? t.removeFavorite : t.addFavorite}
    </button>
  );
}
