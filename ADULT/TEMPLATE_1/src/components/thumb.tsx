import { artStyle } from "@/lib/art";

/** A picture with a fixed shape. No address, or an address that fails: the calm abstract picture stays behind it. */
export function Thumb({
  src, seed, ratio = "16 / 9", width = 320, height = 180, eager = false, fit = "cover", className = "", children,
}: {
  src?: string; seed: string; ratio?: string; width?: number; height?: number; eager?: boolean; fit?: "cover" | "contain";
  className?: string; children?: React.ReactNode;
}) {
  return (
    <span className={`relative block overflow-hidden ${className}`} style={{ aspectRatio: ratio, ...artStyle(seed) }}>
      {src && (
        <img
          src={src} alt="" width={width} height={height} loading={eager ? "eager" : "lazy"} decoding="async"
          className={`absolute inset-0 size-full ${fit === "cover" ? "object-cover" : "object-contain p-3"} transition-transform duration-[var(--kit-motion)] ease-out motion-reduce:transition-none group-hover/card:scale-[1.05] motion-reduce:group-hover/card:scale-100`}
        />
      )}
      {children}
    </span>
  );
}
