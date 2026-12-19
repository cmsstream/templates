import { BookX } from "lucide-react";
import Link from "@/components/link";
import type { MyWords } from "@/lib/words";
import type { ReaderSettings } from "./settings";

/** The pages of the issue. `pages` is the list of picture addresses: empty today, a later task fills it. */
export function Stage({ pages, index, settings, w, backHref, reportHref }: {
  pages: string[]; index: number; settings: ReaderSettings; w: MyWords; backHref: string; reportHref: string;
}) {
  if (pages.length === 0) {
    return (
      <div className="lb-nosource">
        <BookX size={40} strokeWidth={1.25} aria-hidden="true" />
        <p className="lb-nosource-title">{w.noPages}</p>
        <p className="lb-muted">{w.noPagesHint}</p>
        <div className="lb-actions">
          <Link href={backHref} className="lb-btn" data-primary>{w.backToIssue}</Link>
          <Link href={reportHref} className="lb-btn">{w.reportShort}</Link>
        </div>
      </div>
    );
  }
  const image = (src: string, n: number) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img key={n} src={src} alt={`${w.page} ${n + 1}`} width={800} height={1200} loading={n < index + 3 ? "eager" : "lazy"} className="lb-page-img" data-scale={settings.scale} />
  );
  if (settings.layout === "continuous") return <div className="lb-spread" data-layout="continuous">{pages.map(image)}</div>;
  const wanted = settings.layout === "double" ? [index, index + 1] : [index];
  const spread = wanted.filter((n) => n < pages.length);
  if (settings.direction === "rtl") spread.reverse();
  return <div className="lb-spread" data-layout={settings.layout}>{spread.map((n) => image(pages[n], n))}</div>;
}
