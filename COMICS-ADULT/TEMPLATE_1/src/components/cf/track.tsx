"use client";
import { useEffect } from "react";
import { useHistory } from "@/lib/history";

/** Writes the opened series or issue in the history of this browser. */
export function Track({ id, title, poster, path, unit }: { id: string; title: string; poster: string; path: string; unit?: string }) {
  const { add } = useHistory();
  useEffect(() => {
    add({ id, title, poster, path, unit });
  }, [add, id, title, poster, path, unit]);
  return null;
}
