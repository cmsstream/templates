// Skeleton of the real layout: toolbar, then a poster grid. loading.tsx and the static pages show it.
export function PageSkeleton() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="lb-bar"><span className="lb-skel lb-skel-title" /></div>
      <div className="lb-page">
        <ul className="lb-grid" aria-hidden="true">
          {Array.from({ length: 18 }, (_, i) => (
            <li key={i}><div className="lb-card"><div className="lb-cover lb-skel" /><span className="lb-skel lb-skel-line" /><span className="lb-skel lb-skel-line lb-short" /></div></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
