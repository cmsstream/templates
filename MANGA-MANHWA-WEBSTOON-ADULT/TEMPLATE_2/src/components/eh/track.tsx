"use client";
// Puts the opened title (or chapter) in the history of the visitor. It shows nothing.
import { useEffect } from "react";
import { useHistory } from "@/lib/history";

export function Track({ id, title, poster, path, unit }: { id: string; title: string; poster: string; path: string; unit?: string }) {
  const { add } = useHistory();
  useEffect(() => {
    add({ id, title, poster, path, unit });
    // add is stable; the item changes only with the page
  }, [add, id, title, poster, path, unit]);
  return null;
}
