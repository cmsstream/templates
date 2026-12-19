// Skeleton with the shape of the real page: a hero, then a row of covers (loading.tsx, and the static build while a page loads).
export function PageSkeleton() {
  return (
    <div aria-busy="true">
      <div className="cx-dark cx-cut-b">
        <div className="cx-wrap cx-hero-grid">
          <div className="cx-hero-text">
            <div className="cx-skel h-6 w-32 opacity-40" />
            <div className="cx-skel h-24 w-full max-w-md opacity-40" />
            <div className="cx-skel h-12 w-48 opacity-40" />
          </div>
          <div className="cx-hero-art"><div className="cx-skel absolute inset-0 opacity-30" /></div>
        </div>
      </div>
      <div className="cx-wrap cx-section">
        <div className="cx-skel mb-5 h-9 w-56" />
        <ul className="cx-grid">
          {Array.from({ length: 8 }, (_, i) => <li key={i}><div className="cx-skel aspect-[2/3] w-full" /><div className="cx-skel mt-2 h-5 w-3/4" /></li>)}
        </ul>
      </div>
    </div>
  );
}
