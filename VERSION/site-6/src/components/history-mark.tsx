"use client";
import { useEffect } from "react";
import { useHistory } from "@/lib/history";

/** Writes the title (and the episode) in the history of this browser when the page opens. */
export function HistoryMark({ id, title, poster, path, unit }: { id: string; title: string; poster: string; path: string; unit?: string }) {
  const { add } = useHistory();
  useEffect(() => {
    add({ id, title, poster, path, unit });
  }, [add, id, title, poster, path, unit]);
  return null;
}
