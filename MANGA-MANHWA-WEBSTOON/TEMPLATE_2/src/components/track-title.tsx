"use client";
// Writes the title (and the chapter) in the history of the visitor when the page opens.
import { useEffect } from "react";
import { useHistory } from "@/lib/history";

export function TrackTitle({ id, title, poster, unit }: { id: string; title: string; poster: string; unit?: string }) {
  const { add } = useHistory();
  useEffect(() => {
    add({ id, title, poster, path: `/title/${id}${unit ? `/${encodeURIComponent(unit)}` : ""}`, unit });
  }, [add, id, title, poster, unit]);
  return null;
}
