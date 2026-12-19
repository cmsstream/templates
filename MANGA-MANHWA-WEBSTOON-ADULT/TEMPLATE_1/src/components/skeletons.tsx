// The skeleton of the cover wall: the same grid as the real pages, so nothing jumps. loading.tsx and the static pages use it.
export function WallSkeleton() {
  return (
    <div className="wrap py-4" aria-hidden="true">
      <div className="skeleton mb-3 h-5 w-40 mini-radius" />
      <ul className="wall m-0 list-none p-0">
        {Array.from({ length: 10 }, (_, i) => (
          <li key={i}><div className="skeleton mini-radius" style={{ aspectRatio: "460 / 650" }} /></li>
        ))}
      </ul>
    </div>
  );
}
