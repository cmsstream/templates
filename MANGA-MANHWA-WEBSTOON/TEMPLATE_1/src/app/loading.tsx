import { Container } from "@/components/parts";

const bar = "animate-pulse rounded-lg bg-secondary motion-reduce:animate-none";

/** The skeleton of the real layout: banner card, two rankings, a row of squares. */
export default function Loading() {
  return (
    <Container className="py-6 md:py-8" >
      <div role="status" aria-busy="true" className="grid gap-10">
        <div className={`${bar} h-56 rounded-[var(--kit-radius)] md:h-[21rem]`} />
        <div className="grid gap-8 lg:grid-cols-2">
          {[0, 1].map((k) => (
            <div key={k} className="grid gap-3">
              <div className={`${bar} h-7 w-48`} />
              {Array.from({ length: 4 }, (_, i) => <div key={i} className={`${bar} h-[4.5rem]`} />)}
            </div>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6">
          {Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="grid gap-2"><div className={`${bar} aspect-square`} /><div className={`${bar} h-4`} /><div className={`${bar} h-3 w-1/2`} /></div>
          ))}
        </div>
      </div>
    </Container>
  );
}
