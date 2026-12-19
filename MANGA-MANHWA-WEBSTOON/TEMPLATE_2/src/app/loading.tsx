// Skeletons of the real layout: the hero, the three columns and a cover row.
export default function Loading() {
  const block = "animate-pulse rounded-md bg-secondary";
  return (
    <div className="flex flex-col gap-6" aria-busy="true">
      <div className={`${block} h-[15.5rem] sm:h-[17rem]`} />
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((c) => (
          <div key={c} className="dex-card flex flex-col gap-1 p-1">
            {Array.from({ length: 6 }, (_, i) => <div key={i} className={`${block} h-11`} />)}
          </div>
        ))}
      </div>
      <div className="flex gap-2.5 overflow-hidden [contain:paint]">
        {Array.from({ length: 10 }, (_, i) => <div key={i} className={`${block} aspect-[2/3] w-32 flex-none`} />)}
      </div>
    </div>
  );
}
