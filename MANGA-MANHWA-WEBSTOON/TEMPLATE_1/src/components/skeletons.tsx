// The skeletons of the loading screens (loading.tsx files). The static build shows the same ones while it loads the data.
import { Container } from "@/components/parts";

const bar = "animate-pulse rounded-lg bg-secondary motion-reduce:animate-none";

/** The skeleton of the real layout: banner card, two rankings, a row of squares. */
export function PageSkeleton() {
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

/** Banner, episode rows and the side card. */
export function TitleSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <div className={`${bar} h-52 !rounded-none md:h-72`} />
      <Container className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_21.5rem] lg:gap-12">
        <div className="order-2 grid gap-3 lg:order-1">
          {Array.from({ length: 6 }, (_, i) => <div key={i} className={`${bar} h-[4.75rem]`} />)}
        </div>
        <div className={`${bar} order-1 h-80 lg:order-2`} />
      </Container>
    </div>
  );
}
