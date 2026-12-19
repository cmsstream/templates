"use client";
// Writes the title (and the episode) in the reading history of this browser when the page opens.
import { useEffect, useRef } from "react";
import { useHistory } from "@/lib/history";

export function HistoryTracker({ id, title, poster, unit }: { id: string; title: string; poster: string; unit?: string }) {
  const { history, add } = useHistory();
  const latest = useRef(history);
  latest.current = history;
  useEffect(() => {
    // One tick later: the first render shows the empty server list, the real list arrives right after it.
    const timer = setTimeout(() => {
      add({ id, title, poster, path: `/title/${id}`, unit: unit ?? latest.current.find((s) => s.id === id)?.unit });
    }, 0);
    return () => clearTimeout(timer);
  }, [id, unit, title, poster, add]);
  return null;
}
