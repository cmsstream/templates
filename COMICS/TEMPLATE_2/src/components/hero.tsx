import type { Title } from "@/catalog/types";
import { SearchBar } from "@/components/search-bar";

/** Cover wall: a tilted collage that fades into the page, with the name of the site and a search call. */
export function Hero({ name, text, call, covers }: { name: string; text: string; call: string; covers: Title[] }) {
  const pics = covers.filter((c) => c.cover).slice(0, 12);
  const columns = [0, 1, 2, 3].map((c) => pics.filter((_, i) => i % 4 === c));
  // On a phone the wall has 6 columns: the same pictures, in a different split.
  return (
    <section className="gc-hero px-5 py-8 md:px-10 md:py-14">
      <div className="relative z-10 max-w-xl">
        <h1 className="text-3xl font-extrabold leading-tight md:text-5xl" dir="auto">{name}</h1>
        {text && <p className="mt-3 line-clamp-3 text-base text-muted-foreground md:text-lg" dir="auto">{text}</p>}
        <p className="mb-2 mt-6 text-sm font-bold">{call}</p>
        <SearchBar id="hero-q" />
      </div>
      <div className="gc-wall" aria-hidden="true">
        {columns.map((col, i) => (
          <div key={i}>
            {col.map((c) => (
              // eslint-disable-next-line @next/next/no-img-element -- remote catalog pictures
              <img key={c.id} src={c.cover} alt="" width={400} height={600} loading={i < 2 ? "eager" : "lazy"} decoding="async" />
            ))}
          </div>
        ))}
      </div>
    </section>
  );
}
