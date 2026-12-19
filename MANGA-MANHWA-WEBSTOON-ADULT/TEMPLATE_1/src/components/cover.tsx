import Link from "@/components/link";

/** One cover with its caption plate. No score, no icons. `meta` shows when the plate opens (hover or focus). */
export function Cover({ href, name, src, meta, first = false }: { href: string; name: string; src: string; meta?: string; first?: boolean }) {
  return (
    <Link href={href} className="cover" title={name}>
      {src ? (
        <img src={src} alt="" width={460} height={650} loading={first ? "eager" : "lazy"} decoding="async" />
      ) : (
        <span className="cover-blank" aria-hidden="true" />
      )}
      <span className="plate">
        <span className="plate-title" dir="auto">{name}</span>
        {meta ? <span className="plate-meta">{meta}</span> : null}
      </span>
    </Link>
  );
}
