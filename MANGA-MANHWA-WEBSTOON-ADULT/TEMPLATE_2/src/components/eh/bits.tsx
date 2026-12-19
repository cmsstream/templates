// Small pieces shared by the tables: stars, cover, kind label. Server components, no state.
import { TONE, kindLabel } from "@/lib/gallery";
import type { MyWords } from "@/lib/words";

/** Score 0-100 as five stars with a partial fill. Null: nothing is shown. */
export function Stars({ score, label }: { score: number | null; label: string }) {
  if (score === null) return null;
  const five = Math.round(score / 2) / 10;
  return (
    <span className="eh-stars" role="img" aria-label={`${label}: ${five} / 5`} title={`${score} / 100`}>
      <span aria-hidden="true" className="eh-stars-fill" style={{ inlineSize: `${score}%` }}>★★★★★</span>
      <span aria-hidden="true">★★★★★</span>
    </span>
  );
}

/** A cover with a fixed 2:3 frame. An empty address gives a calm empty frame. */
export function Cover({ src, alt, width, height, lazy = true, color }: {
  src: string; alt: string; width: number; height: number; lazy?: boolean; color?: string;
}) {
  if (!src) {
    return (
      <span className="eh-nocover" role="img" aria-label={alt}
        style={{ aspectRatio: `${width} / ${height}`, ...(color ? { ["--cover" as string]: color } : {}) }} />
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return <img src={src} alt={alt} width={width} height={height} loading={lazy ? "lazy" : "eager"} decoding="async" className="eh-cover" />;
}

export function KindLabel({ kind, t }: { kind: string; t: MyWords }) {
  if (!kind) return null;
  return <span className="eh-label" style={{ ["--shift" as string]: TONE[kind] ?? 0 }}>{kindLabel(t, kind)}</span>;
}
