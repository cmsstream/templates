import Link from "@/components/link";
import { Thumb } from "./thumb";
import { artStyle } from "@/lib/art";

type Named = { id: string; name: string; image?: string };

/** A category as a picture tile: abstract picture, name on a dark fade. */
export function CategoryTile({ tag, sub, className = "" }: { tag: { id: string; name: string }; sub?: string; className?: string }) {
  return (
    <Link href={`/search?tag=${tag.id}`} className={`group/card relative block overflow-hidden rounded-[var(--r)] ${className}`} style={{ aspectRatio: "16 / 9", ...artStyle(tag.name) }}>
      <span className="kit-on-media absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent px-2.5 pb-2 pt-8 text-white">
        <span className="line-clamp-2 break-words text-[13px] font-extrabold leading-tight" dir="auto">{tag.name}</span>
        {sub && <span className="block truncate text-[11px] text-white/80">{sub}</span>}
      </span>
      <span aria-hidden="true" className="absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-transparent transition-shadow group-hover/card:ring-[var(--brand)]" />
    </Link>
  );
}

/** A channel: its logo on a calm picture, and its name. */
export function ChannelCard({ channel }: { channel: Named }) {
  return (
    <Link href={`/channel/${channel.id}`} className="group/card block min-w-0">
      <Thumb src={channel.image} seed={channel.name} fit="contain" className="rounded-[var(--r)] border border-border" width={320} height={180} />
      <span className="mt-1.5 block truncate text-[13px] font-bold group-hover/card:text-[var(--brand)] group-hover/card:underline" dir="auto">{channel.name}</span>
    </Link>
  );
}

/** A performer: a square portrait and the name. */
export function PerformerCard({ performer }: { performer: Named }) {
  return (
    <Link href={`/performer/${performer.id}`} className="group/card block min-w-0">
      <Thumb src={performer.image} seed={performer.name} ratio="1 / 1" width={240} height={240} className="rounded-[var(--r)]">
        {!performer.image && (
          <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-3xl font-black text-foreground/50">{performer.name.trim().charAt(0).toUpperCase()}</span>
        )}
      </Thumb>
      <span className="mt-1.5 block truncate text-[13px] font-bold group-hover/card:text-[var(--brand)] group-hover/card:underline" dir="auto">{performer.name}</span>
    </Link>
  );
}
