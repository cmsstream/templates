"use client";
import { useEffect } from "react";
import { useHistory } from "@/lib/history";

/** Adds the opened title (and chapter) to the history of the visitor. Shows nothing. */
export function TrackTitle({ id, title, poster, path, unit }: { id: string; title: string; poster: string; path: string; unit?: string }) {
  const { add } = useHistory();
  useEffect(() => {
    add({ id, title, poster, path, unit });
  }, [add, id, title, poster, path, unit]);
  return null;
}
