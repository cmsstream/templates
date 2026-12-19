import { Container } from "@/components/parts";

const bar = "animate-pulse rounded-lg bg-secondary motion-reduce:animate-none";

/** Banner, episode rows and the side card. */
export default function Loading() {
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
