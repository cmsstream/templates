"use client";
import { useRouter } from "next/navigation";
import { useSite } from "@/components/site-context";

/** The genre select in the heading of a browse page. Without JavaScript the link list below does the same. */
export function GenreSelect({ base, genres, value, view, sort }: { base: string; genres: { id: string; name: string }[]; value: string; view: string; sort: string }) {
  const { m } = useSite();
  const router = useRouter();
  const go = (id: string) => {
    const search = new URLSearchParams();
    if (id) search.set("genre", id);
    if (view === "grid") search.set("view", "grid");
    if (sort) search.set("sort", sort);
    const text = search.toString();
    router.push(text ? `${base}?${text}` : base, { scroll: false });
  };
  return (
    <label className="inline-flex items-center">
      <span className="sr-only">{m.genre}</span>
      <select value={value} onChange={(e) => go(e.target.value)}
        className="min-h-11 max-w-[60vw] rounded-[calc(var(--kit-radius)*0.5)] border border-[color-mix(in_srgb,var(--kit-text)_55%,transparent)] bg-background px-3 text-sm font-semibold text-foreground">
        <option value="">{m.anyGenre}</option>
        {genres.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>
    </label>
  );
}
