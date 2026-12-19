// Skeleton of the real layout: a row of section heading and a grid of 16:9 cards. app/loading.tsx and the static pages use it.
export function PageSkeleton() {
  return (
    <div className="grid gap-6" aria-busy="true">
      <div className="a1-skel h-7 w-48 rounded-[var(--r)]" />
      <ul className="grid grid-cols-2 gap-x-2.5 gap-y-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" aria-hidden="true">
        {Array.from({ length: 10 }, (_, i) => (
          <li key={i} className="grid gap-2">
            <div className="a1-skel aspect-video rounded-[var(--r)]" />
            <div className="a1-skel h-3.5 w-11/12 rounded" />
            <div className="a1-skel h-3 w-1/2 rounded" />
          </li>
        ))}
      </ul>
    </div>
  );
}
