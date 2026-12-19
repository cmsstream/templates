import type { Title } from "@/catalog/types";
import { lengthText, percentText } from "@/lib/format";
import { pathOf } from "@/lib/path";
import type { MyWords } from "@/lib/words";
import { Card, Grid } from "./card";

/** The grid of videos. Under each picture: duration, rating (only when the catalog has one) and channel. */
export function VideoGrid({ items, w, language, className }: { items: Title[]; w: MyWords; language: string; className?: string }) {
  return (
    <Grid className={className}>
      {items.map((t, i) => (
        <Card key={t.id} href={pathOf(t)} title={t.name} image={t.cover} eager={i < 6}
          meta={[lengthText(t.minutes, w), percentText(t.score, language), t.maker?.name].filter(Boolean).join(" · ")} />
      ))}
    </Grid>
  );
}
