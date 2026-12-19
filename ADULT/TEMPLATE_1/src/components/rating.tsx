import { ThumbsUp } from "lucide-react";

/** The score of the catalog (0 to 100) as a percent with a small bar. Nothing when the catalog has no score. */
export function Rating({ score, label }: { score: number | null; label: string }) {
  if (score === null) return null;
  return (
    <span className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground" title={`${label}: ${score}%`}>
      <ThumbsUp className="size-3" aria-hidden="true" />
      <span className="sr-only" dir="auto">{label}</span>
      <span className="tabular-nums">{score}%</span>
      <span className="h-1 w-7 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
        <span className="block h-full rounded-full bg-[var(--brand)]" style={{ width: `${score}%` }} />
      </span>
    </span>
  );
}
