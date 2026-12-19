"use client";
import { useSite } from "@/components/site-context";
import { Row } from "@/components/row";
import { useHistory } from "@/lib/history";
import type { TileData } from "@/lib/tiles";

/** The titles that this browser opened last. No progress bar: only the picture, the title and where the visitor stopped. */
export function ContinueRow() {
  const { m, t } = useSite();
  const { history } = useHistory();
  const items: TileData[] = history.slice(0, 20).map((h) => ({
    id: h.id, name: h.title, image: h.poster, cover: "", year: null, minutes: null, genres: [], kind: "", score: null,
    href: h.path, card: false,
    badge: h.unit ? h.unit.replace(/^s(\d+)e(\d+)$/i, (_, s, e) => `${t.season} ${s} · ${t.episode} ${e}`) : undefined,
  }));
  return <Row id="continue" title={m.continueRow} items={items} />;
}
