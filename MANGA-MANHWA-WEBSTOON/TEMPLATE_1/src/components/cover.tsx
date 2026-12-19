import { flat } from "@/lib/ui";

/** A square crop of the cover (top of the picture), with a calm fallback when the address is empty. */
export function Cover({ src, name, color, eager = false, className = "", size = 360 }: {
  src: string; name: string; color: string; eager?: boolean; className?: string; size?: number;
}) {
  return (
    <span className={`relative block aspect-square w-full overflow-hidden bg-secondary ${className}`} style={{ background: flat(color, 30) }}>
      {src ? (
        <img src={src} alt="" width={size} height={size} loading={eager ? "eager" : "lazy"} decoding="async"
          className="absolute inset-0 size-full object-cover object-top" />
      ) : (
        <span aria-hidden="true" className="absolute inset-0 grid place-items-center text-4xl font-black opacity-50">
          {name.trim().charAt(0).toUpperCase()}
        </span>
      )}
    </span>
  );
}
