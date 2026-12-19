"use client";
import { Heart } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";

type Item = { id: string; title: string; poster: string };

/** Saves a title in the favorites of this browser. "icon" is for cards, "pill" for the title page. */
export function SaveButton({ item, variant = "icon" }: { item: Item; variant?: "icon" | "pill" }) {
  const { t } = useSite();
  const { has, toggle } = useFavorites();
  const saved = has(item.id);
  const label = saved ? t.removeFavorite : t.addFavorite;
  const icon = <Heart size={18} aria-hidden="true" className={saved ? "fill-current" : ""} />;
  if (variant === "pill") {
    return (
      <button type="button" aria-pressed={saved} onClick={() => toggle(item)}
        className="inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
        style={saved ? { background: "var(--brand)", color: "var(--brand-ink)", borderColor: "var(--brand)" } : undefined}>
        {icon}{saved ? t.favorites : t.addFavorite}
      </button>
    );
  }
  return (
    <button type="button" aria-pressed={saved} aria-label={label} title={label} onClick={() => toggle(item)}
      className="grid size-11 shrink-0 place-items-center rounded-full border border-white/40 bg-black/40 text-white transition-colors hover:bg-white/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
      style={saved ? { background: "var(--brand)", color: "var(--brand-ink)", borderColor: "var(--brand)" } : undefined}>
      {icon}
    </button>
  );
}
