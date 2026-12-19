/** A picture with a fixed shape. Without an address it shows a calm halftone panel, never a broken image. */
export function Pic({ src, alt, ratio = "3 / 4", width = 300, height = 400, eager, position = "top", className = "" }: {
  src: string; alt: string; ratio?: string; width?: number; height?: number; eager?: boolean; position?: string; className?: string;
}) {
  return (
    <span className={`cf-pic ${className}`} style={{ aspectRatio: ratio }}>
      {src ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async"
          style={{ objectPosition: position }} />
      ) : (
        <span className="cf-pic-empty" role="img" aria-label={alt} />
      )}
    </span>
  );
}
