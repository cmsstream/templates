"use client";
import { Heart } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";

type Item = { id: string; title: string; poster: string };

/** Save a series in this browser (the favorites of the kit). */
export function SaveButton({ item, label, savedLabel, className }: { item: Item; label: string; savedLabel: string; className?: string }) {
  const { has, toggle } = useFavorites();
  const { t } = useSite();
  const saved = has(item.id);
  return (
    <button type="button" className={className ?? "lb-btn"} aria-pressed={saved} title={saved ? t.removeFavorite : t.addFavorite}
      onClick={() => toggle(item)}>
      <Heart size={16} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
      <span className="lb-btn-text">{saved ? savedLabel : label}</span>
    </button>
  );
}

/** The same action as a line of a menu. */
export function SaveItem({ item, label, savedLabel }: { item: Item; label: string; savedLabel: string }) {
  const { has, toggle } = useFavorites();
  const saved = has(item.id);
  return (
    <button type="button" role="menuitem" className="lb-menu-item" onClick={() => toggle(item)}>
      <Heart size={16} aria-hidden="true" fill={saved ? "currentColor" : "none"} />
      {saved ? savedLabel : label}
    </button>
  );
}
