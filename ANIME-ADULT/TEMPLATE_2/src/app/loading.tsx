// Skeletons of the real layout: a heading, a strip of six posters, three release posts, and the sidebar.
export default function Loading() {
  return (
    <div className="cb-cols" aria-busy="true">
      <div className="cb-main" aria-hidden="true">
        <div className="cb-skel h-9 w-2/3" />
        <div className="grid grid-cols-3 gap-3 sm:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className="cb-skel aspect-[2/3]" />)}
        </div>
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="grid grid-cols-[6.5rem_1fr] gap-4 sm:grid-cols-[9.5rem_1fr]">
            <div className="cb-skel aspect-[2/3]" />
            <div className="grid content-start gap-2"><div className="cb-skel h-6 w-3/4" /><div className="cb-skel h-4 w-1/2" /><div className="cb-skel h-10" /><div className="cb-skel h-9 w-2/3" /></div>
          </div>
        ))}
      </div>
      <aside className="cb-side" aria-hidden="true"><div className="cb-skel h-14" /><div className="cb-skel h-56" /><div className="cb-skel h-72" /></aside>
    </div>
  );
}
