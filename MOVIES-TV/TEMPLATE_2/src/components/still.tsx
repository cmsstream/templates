import type { Title } from "@/catalog/types";

/** A still (16:9) of a title. Falls back to the poster in its own ratio box, or to a calm empty box. */
export function Still({ title, ratio = "16/9", eager = false, sizes, className = "" }: {
  title: Pick<Title, "name" | "banner" | "cover">; ratio?: string; eager?: boolean; sizes?: string; className?: string;
}) {
  const src = title.banner || title.cover;
  const wide = !!title.banner;
  return (
    <span className={`mag-still ${className}`} style={{ aspectRatio: ratio }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={title.name} width={wide ? 1280 : 500} height={wide ? 720 : 750} sizes={sizes}
          loading={eager ? "eager" : "lazy"} decoding="async" />
      ) : <span aria-hidden="true" className="mag-still-empty">{title.name.slice(0, 1)}</span>}
    </span>
  );
}
