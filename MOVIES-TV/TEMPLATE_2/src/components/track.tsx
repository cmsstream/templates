"use client";
import { useEffect } from "react";
import { useHistory } from "@/lib/history";

/** Writes the opened title in the history of the visitor. It shows nothing. */
export function Track({ id, title, poster, path }: { id: string; title: string; poster: string; path: string }) {
  const { add } = useHistory();
  useEffect(() => add({ id, title, poster, path }), [add, id, title, poster, path]);
  return null;
}
