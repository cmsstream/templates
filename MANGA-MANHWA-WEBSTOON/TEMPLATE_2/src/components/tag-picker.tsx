"use client";
// Tags with three states: neutral, include, exclude. Without JavaScript a tag is a checkbox (include only),
// and the form still works as a GET form. With JavaScript one click includes, a second click excludes, a third resets.
import { useState } from "react";

type State = "" | "in" | "out";
export type TagItem = { id: string; name: string };

export function TagPicker({ items, include, exclude, includeName, excludeName, labels }:
  { items: TagItem[]; include: string[]; exclude: string[]; includeName: string; excludeName: string; labels: { in: string; out: string } }) {
  const [states, setStates] = useState<Record<string, State>>(() => ({
    ...Object.fromEntries(include.map((id) => [id, "in" as State])), ...Object.fromEntries(exclude.map((id) => [id, "out" as State])),
  }));
  const cycle = (id: string) => setStates((s) => ({ ...s, [id]: s[id] === "in" ? "out" : s[id] === "out" ? "" : "in" }));
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((item) => {
        const state = states[item.id] ?? "";
        return (
          <label key={item.id} className="dex-tag" data-state={state} onClick={(e) => { e.preventDefault(); cycle(item.id); }}>
            <input type="checkbox" name={includeName} value={item.id} checked={state === "in"} readOnly />
            {state === "out" && <input type="hidden" name={excludeName} value={item.id} />}
            <span aria-hidden="true" className="me-1 font-bold">{state === "in" ? "+" : state === "out" ? "−" : ""}</span>
            <span dir="auto">{item.name}</span>
            {state && <span className="sr-only">: {state === "in" ? labels.in : labels.out}</span>}
          </label>
        );
      })}
    </div>
  );
}
