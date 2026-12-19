// A calm abstract picture for every item that has no image: it only depends on a text (the name), so it never moves.
import type { CSSProperties } from "react";

const hash = (text: string) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
};

export function artStyle(seed: string): CSSProperties {
  const h = hash(seed || "x");
  const angle = h % 360;
  const strong = 38 + ((h >>> 3) % 40);
  const soft = 6 + ((h >>> 9) % 14);
  const x = (h >>> 5) % 100;
  const y = (h >>> 12) % 100;
  return {
    backgroundColor: "var(--kit-surface-2)",
    backgroundImage: [
      `radial-gradient(circle at ${x}% ${y}%, color-mix(in srgb, var(--brand) ${strong}%, transparent) 0, transparent 58%)`,
      `radial-gradient(circle at ${100 - x}% ${100 - y}%, color-mix(in srgb, var(--kit-text) ${soft}%, transparent) 0, transparent 50%)`,
      `linear-gradient(${angle}deg, color-mix(in srgb, var(--kit-text) ${soft}%, var(--kit-surface)), var(--kit-surface-2))`,
    ].join(","),
  };
}
