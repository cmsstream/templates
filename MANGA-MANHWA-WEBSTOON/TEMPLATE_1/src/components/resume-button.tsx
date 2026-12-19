"use client";
// "Continue: episode N" when this browser remembers the last episode of the series.
import Link from "@/components/link";
import { useSite } from "@/components/site-context";
import { useHistory } from "@/lib/history";
import { fill, myWords } from "@/lib/words";

export function ResumeButton({ id, units }: { id: string; units: string[] }) {
  const { language } = useSite();
  const { history } = useHistory();
  const last = history.find((s) => s.id === id)?.unit;
  if (!last || !units.includes(last)) return null;
  return (
    <Link href={`/title/${id}/${encodeURIComponent(last)}`}
      className="flex h-12 items-center justify-center rounded-full border-2 border-foreground px-5 text-sm font-extrabold hover:bg-secondary">
      {fill(myWords(language).continueReading, last)}
    </Link>
  );
}
