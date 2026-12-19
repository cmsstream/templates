import { HeroSkeleton, RowSkeleton } from "@/components/skeletons";

export default function Loading() {
  return (
    <>
      <HeroSkeleton />
      <div className="-mt-[clamp(5rem,12vw,10rem)] flex flex-col gap-8"><RowSkeleton tall /><RowSkeleton /><RowSkeleton /></div>
    </>
  );
}
