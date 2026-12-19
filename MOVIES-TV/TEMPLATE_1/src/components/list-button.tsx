"use client";
import { Check, Plus } from "lucide-react";
import { useSite } from "@/components/site-context";
import { useFavorites } from "@/kit/favorites";

type Props = { id: string; name: string; poster: string; variant?: "round" | "pill" | "media"; className?: string };

/** Add to or remove from "my list" (the favorites of this browser). */
export function ListButton({ id, name, poster, variant = "round", className = "" }: Props) {
  const { t, m } = useSite();
  const { has, toggle } = useFavorites();
  const on = has(id);
  const label = on ? m.removeFromList : t.addFavorite;
  const Icon = on ? Check : Plus;
  const look =
    variant === "round"
      ? "size-9 rounded-full border-2 border-[color-mix(in_srgb,var(--kit-text)_55%,transparent)] bg-background/60 text-foreground hover:border-foreground"
      : variant === "media"
        ? "size-11 rounded-full border-2 border-white/60 bg-black/40 text-white backdrop-blur hover:border-white"
        : "min-h-11 gap-2 rounded-[calc(var(--kit-radius)*0.5)] bg-secondary px-4 font-semibold text-foreground hover:brightness-110";
  return (
    <button type="button" aria-pressed={on} aria-label={variant === "pill" ? undefined : label} title={label}
      onClick={() => toggle({ id, title: name, poster })}
      className={`shrink-0 cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-[var(--kit-text)] ${variant === "pill" ? "inline-flex items-center" : "inline-grid place-items-center"} ${look} ${className}`}>
      <Icon className="size-5" aria-hidden="true" />
      {variant === "pill" && <span>{on ? m.removeFromList : t.addFavorite}</span>}
    </button>
  );
}
