"use client";
// Writes the page in the history of the visitor when it opens.
import { useEffect } from "react";
import { useHistory } from "@/lib/history";

export function Track({ id, title, poster, path, unit }: { id: string; title: string; poster: string; path: string; unit?: string }) {
  const { add } = useHistory();
  useEffect(() => add({ id, title, poster, path, unit }), [add, id, title, poster, path, unit]);
  return null;
}
