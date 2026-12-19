// Skeletons of the real layout: a large row, then smaller rows of tall posters.
const poster = "aspect-[2/3] shrink-0 animate-pulse rounded-xl bg-secondary motion-reduce:animate-none";

export default function Loading() {
  return (
    <div className="mx-auto flex max-w-[110rem] flex-col gap-8" aria-busy="true">
      <div className="flex gap-2 overflow-hidden">{Array.from({ length: 8 }, (_, i) => <div key={i} className="h-11 w-24 shrink-0 animate-pulse rounded-full bg-secondary motion-reduce:animate-none" />)}</div>
      {[0, 1, 2].map((row) => (
        <div key={row} className="flex flex-col gap-3 overflow-hidden">
          <div className="h-7 w-48 animate-pulse rounded-lg bg-secondary motion-reduce:animate-none" />
          <div className="flex gap-4 overflow-hidden">
            {Array.from({ length: 8 }, (_, i) => <div key={i} className={`${poster} ${row === 0 ? "w-[clamp(10.5rem,18vw,15rem)]" : "w-[clamp(9rem,14vw,12.5rem)]"}`} />)}
          </div>
        </div>
      ))}
    </div>
  );
}
