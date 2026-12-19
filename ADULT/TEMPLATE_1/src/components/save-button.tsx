"use client";
import { Bookmark, BookmarkCheck } from "lucide-react";
import { useFavorites } from "@/kit/favorites";
import { useT } from "@/lib/use-t";

type Item = { id: string; title: string; poster: string };

/** Save to "my list" (this browser only). "card": a round button on a picture; "full": a labelled button. */
export function SaveButton({ item, variant = "card" }: { item: Item; variant?: "card" | "full" }) {
  const { t } = useT();
  const { has, toggle } = useFavorites();
  const on = has(item.id);
  const label = on ? t.removeFavorite : t.addFavorite;
  const Icon = on ? BookmarkCheck : Bookmark;
  if (variant === "full") {
    return (
      <button
        type="button" onClick={() => toggle(item)} aria-pressed={on} aria-label={label} title={label}
        className={`inline-flex min-h-11 items-center gap-2 rounded-[var(--r)] border px-3.5 text-sm font-semibold transition-colors md:min-h-10 ${
          on ? "border-transparent bg-primary text-primary-foreground" : "border-border bg-secondary hover:bg-card"}`}
      >
        <Icon className="size-4" aria-hidden="true" />
        {on ? t.savedVideo : t.saveVideo}
      </button>
    );
  }
  return (
    <button
      type="button" onClick={() => toggle(item)} aria-pressed={on} aria-label={label} title={label}
      className={`kit-on-media absolute end-1.5 top-1.5 z-10 grid size-8 place-items-center rounded-full bg-black/60 text-white transition-opacity duration-[var(--kit-motion)] hover:bg-black focus-visible:opacity-100 group-focus-within/card:opacity-100 group-hover/card:opacity-100 pointer-coarse:size-11 pointer-coarse:opacity-100 ${
        on ? "opacity-100" : "opacity-0"}`}
    >
      <Icon className={`size-4 ${on ? "text-[var(--brand)]" : ""}`} aria-hidden="true" />
    </button>
  );
}
