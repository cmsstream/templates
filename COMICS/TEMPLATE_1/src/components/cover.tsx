// A picture with a fixed shape (no layout jump) and a calm fallback when the address is empty.
export function Cover({ src, alt, ratio = "2 / 3", width = 300, height = 450, eager = false, className = "" }: {
  src: string; alt: string; ratio?: string; width?: number; height?: number; eager?: boolean; className?: string;
}) {
  if (!src) {
    return (
      <div className={`cx-nocover ${className}`} style={{ aspectRatio: ratio }} role="img" aria-label={alt}>
        <span aria-hidden="true">{Array.from(alt.trim())[0] ?? ""}</span>
      </div>
    );
  }
  return (
    <img src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async"
      className={`cx-img ${className}`} style={{ aspectRatio: ratio }} />
  );
}
