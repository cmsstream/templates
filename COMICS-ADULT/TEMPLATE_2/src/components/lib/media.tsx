import { BookOpen } from "lucide-react";

/** A picture with a fixed ratio. An empty address shows a calm block with an icon (no layout jump). */
export function Cover({ src, alt, width = 300, height = 450, eager = false, className }: {
  src: string; alt: string; width?: number; height?: number; eager?: boolean; className?: string;
}) {
  if (!src) {
    return <span className={`lb-nocover ${className ?? ""}`} role="img" aria-label={alt}><BookOpen aria-hidden="true" size={28} strokeWidth={1.5} /></span>;
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async" className={className} />
  );
}
