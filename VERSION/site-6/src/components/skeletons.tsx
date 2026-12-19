// Skeletons with the same layout as the real pages (no text: the pages have their own h1).
const bar = "nf-skeleton rounded";

export function RowSkeleton({ tall = false }: { tall?: boolean }) {
  return (
    <div className="px-[var(--gutter)]" aria-hidden="true">
      <div className={`${bar} mb-3 h-5 w-48`} />
      <div className="flex gap-[var(--gap)] overflow-hidden">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className={`${bar} shrink-0 ${tall ? "aspect-[2/3] w-36" : "aspect-video w-[min(16rem,45vw)]"}`} />
        ))}
      </div>
    </div>
  );
}

export function HeroSkeleton() {
  return (
    <div className="relative h-[clamp(34rem,100svh,64rem)] bg-[var(--kit-surface-2)]" aria-hidden="true">
      <div className="absolute inset-x-[var(--gutter)] bottom-[clamp(7rem,16vw,13rem)] flex max-w-xl flex-col gap-3">
        <div className={`${bar} h-12 w-3/4`} /><div className={`${bar} h-4 w-1/2`} /><div className={`${bar} h-16 w-full`} />
        <div className="flex gap-3"><div className={`${bar} h-12 w-32`} /><div className={`${bar} h-12 w-36`} /></div>
      </div>
    </div>
  );
}

export function GridSkeleton({ head = true }: { head?: boolean }) {
  return (
    <div className="px-[var(--gutter)] pb-8 pt-[calc(var(--hdr)+1.25rem)]" aria-hidden="true">
      {head && <div className={`${bar} mb-5 h-8 w-64`} />}
      <ul className="grid grid-cols-2 gap-x-1.5 gap-y-5 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
        {Array.from({ length: 12 }, (_, i) => <li key={i} className={`${bar} aspect-video`} />)}
      </ul>
    </div>
  );
}

export function PageSkeleton() {
  return (
    <div className="pb-8 pt-[calc(var(--hdr)+1.25rem)]">
      <div className="mb-6 px-[var(--gutter)]" aria-hidden="true"><div className={`${bar} h-8 w-56`} /></div>
      <div className="flex flex-col gap-8"><RowSkeleton /><RowSkeleton /><RowSkeleton /></div>
    </div>
  );
}
