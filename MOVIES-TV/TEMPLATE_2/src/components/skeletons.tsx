/** Skeleton of the real layout: a large still, a title line, and three uneven stills. loading.tsx and the static pages show it. */
export function PageSkeleton() {
  return (
    <div aria-busy="true" style={{ paddingTop: "1.5rem" }}>
      <div className="mag-skel" style={{ aspectRatio: "16/9", maxHeight: "60vh", width: "100%" }} />
      <div className="mag-skel" style={{ height: "clamp(2.5rem,7vw,6rem)", width: "60%", margin: "1.5rem 0" }} />
      <div className="mag-grid12">
        <div className="mag-s7"><div className="mag-skel" style={{ aspectRatio: "16/10" }} /></div>
        <div className="mag-s5"><div className="mag-skel" style={{ aspectRatio: "4/3" }} /></div>
      </div>
    </div>
  );
}
