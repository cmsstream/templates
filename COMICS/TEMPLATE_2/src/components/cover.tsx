import { initial } from "@/lib/format";

/** A cover with a fixed 2:3 frame. An empty address shows a calm block with the first letter. */
export function Cover({ src, name, priority = false, sizes }: { src: string; name: string; priority?: boolean; sizes?: string }) {
  if (!src) {
    return (
      <span className="grid h-full w-full place-items-center bg-secondary text-3xl font-bold text-muted-foreground" aria-hidden="true">{initial(name)}</span>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element -- remote catalog pictures
    <img src={src} alt="" width={400} height={600} sizes={sizes} loading={priority ? "eager" : "lazy"} decoding="async" />
  );
}

/** Round publisher mark: the logo when the catalog has one, else the first letter. */
export function PublisherMark({ name, logo, big = false }: { name: string; logo?: string; big?: boolean }) {
  const size = big ? " gc-logo-big" : "";
  // eslint-disable-next-line @next/next/no-img-element -- remote catalog pictures
  if (logo) return <img className={`gc-logo${size}`} src={logo} alt="" width={20} height={20} loading="lazy" />;
  return <span className={`gc-logo${size}`} aria-hidden="true">{initial(name)}</span>;
}
