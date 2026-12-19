import type { Title } from "@/catalog/types";

/** The few fields a card needs: small data goes to the browser. */
export type CardTitle = Pick<Title, "id" | "name" | "cover" | "count" | "maker" | "year"> & { text: string };

export const toCard = (t: Title): CardTitle => ({
  id: t.id, name: t.name, cover: t.cover, count: t.count, maker: t.maker, year: t.year, text: t.text.slice(0, 220),
});

/** publisher ID -> logo address, from the publishers list. */
export type Logos = Record<string, string>;
