"use client";
import { Check, Heart } from "lucide-react";
import { useWords } from "@/components/use-words";
import { useFavorites } from "@/kit/favorites";

export function SaveButton({ id, name, cover, className = "" }: { id: string; name: string; cover: string; className?: string }) {
  const { t } = useWords();
  const { has, toggle } = useFavorites();
  const saved = has(id);
  return (
    <button type="button" aria-pressed={saved} onClick={() => toggle({ id, title: name, poster: cover })}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full border-2 border-[var(--brand)] px-5 font-bold ${saved ? "bg-primary text-primary-foreground" : "hover:bg-secondary"} ${className}`}>
      {saved ? <Check size={18} aria-hidden="true" /> : <Heart size={18} aria-hidden="true" />}
      {saved ? t.removeFavorite : t.addFavorite}
    </button>
  );
}
