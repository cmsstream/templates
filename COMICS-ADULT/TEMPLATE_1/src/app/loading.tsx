/** Skeleton of the comic page: a big panel and smaller panels, then rows. */
export default function Loading() {
  return (
    <div className="cf-stack" aria-busy="true">
      <div className="cf-skel cf-skel-line" style={{ width: "40%", height: "2.25rem" }} />
      <div className="cf-page">
        <div className="cf-panel cf-p-feature"><div className="cf-skel" style={{ height: "16rem" }} /></div>
        <div className="cf-panel cf-p-latest"><div className="cf-skel" style={{ height: "10rem" }} /></div>
        <div className="cf-panel cf-p-pubs"><div className="cf-skel" style={{ height: "5rem" }} /></div>
        <div className="cf-panel cf-p-random"><div className="cf-skel" style={{ height: "8rem" }} /></div>
      </div>
      <ul className="cf-list cf-list-detailed">
        {[0, 1, 2].map((i) => <li key={i} className="cf-row cf-panel"><div className="cf-skel" style={{ aspectRatio: "2 / 1" }} /><div className="cf-skel" style={{ height: "5rem" }} /></li>)}
      </ul>
    </div>
  );
}
