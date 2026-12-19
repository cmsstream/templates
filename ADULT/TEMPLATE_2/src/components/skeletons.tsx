// Skeleton of the real layout: the bar, then the grid of small thumbnails (app/loading.tsx and the static pages).
export function PageSkeleton() {
  return (
    <div aria-busy="true" role="status">
      <div className="xv-bar"><span className="xv-skel" style={{ width: "12rem", height: "1.2rem" }} /></div>
      <ul className="xv-grid">
        {Array.from({ length: 18 }, (_, i) => (
          <li key={i}>
            <div className="xv-skel" style={{ aspectRatio: "16 / 9" }} />
            <div className="xv-skel" style={{ height: "0.8rem", margin: "0.35rem 0 0.2rem", width: "90%" }} />
            <div className="xv-skel" style={{ height: "0.65rem", width: "60%" }} />
          </li>
        ))}
      </ul>
    </div>
  );
}
