/** Skeleton of the real layout: header strip, hero, and a shelf of covers (loading.tsx, and the static pages while they load). */
export function PageSkeleton() {
  const bar = "animate-pulse rounded-2xl bg-secondary";
  return (
    <div aria-busy="true" role="status">
      <h1 className="sr-only">…</h1>
      <div className={`${bar} h-56 md:h-72`} />
      <div className={`${bar} mt-10 h-7 w-56`} />
      <div className="gc-row">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="px-2"><div className={`${bar} aspect-[2/3]`} /><div className={`${bar} mt-4 h-4 w-3/4`} /><div className={`${bar} mt-2 h-3 w-1/2`} /></div>
        ))}
      </div>
    </div>
  );
}
