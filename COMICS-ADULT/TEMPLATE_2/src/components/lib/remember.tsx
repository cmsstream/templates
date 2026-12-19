"use client";
import { useEffect } from "react";
import { useHistory } from "@/lib/history";

/** Writes the page in the history of this browser when it opens (the "keep reading" shelf and /me read it). */
export function Remember({ id, title, poster, path, unit, onlyIfNew = false }: {
  id: string; title: string; poster: string; path: string; unit?: string; onlyIfNew?: boolean;
}) {
  const { add } = useHistory();
  useEffect(() => {
    if (onlyIfNew) {
      try {
        const old = JSON.parse(localStorage.getItem("lists:history") || "[]");
        if (Array.isArray(old) && old.some((s: { id: string }) => s.id === id)) return;
      } catch { /* a broken history is replaced */ }
    }
    add({ id, title, poster, path, unit });
  }, [add, id, title, poster, path, unit, onlyIfNew]);
  return null;
}
