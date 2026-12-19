import { Tile } from "@/components/tile";
import type { TileData } from "@/lib/tiles";

/** Tight 16:9 grid of tiles with the same hover card as the rows. */
export function TileGrid({ items }: { items: TileData[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-1.5 gap-y-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5 [&>li]:!flex-none">
      {items.map((item) => <Tile key={item.id} item={item} />)}
    </ul>
  );
}
