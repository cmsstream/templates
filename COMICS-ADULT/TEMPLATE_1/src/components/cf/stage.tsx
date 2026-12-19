import type { MyWords } from "@/lib/words";

/** The comic stage. `pages` is empty today; a later task fills it with the picture addresses of the issue. */
export function Stage({ pages, alt, w }: { pages: string[]; alt: string; w: MyWords }) {
  if (pages.length === 0) {
    return (
      <div className="cf-stage cf-stage-empty" role="status">
        <p className="cf-bubble">{w.noPages}</p>
      </div>
    );
  }
  return (
    <div className="cf-stage">
      {pages.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element
        <img key={src} src={src} alt={`${alt} ${i + 1}`} loading={i === 0 ? "eager" : "lazy"} width={800} height={1200} />
      ))}
    </div>
  );
}
