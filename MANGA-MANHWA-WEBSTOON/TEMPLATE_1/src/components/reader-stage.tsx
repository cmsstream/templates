import Link from "@/components/link";
import { href } from "@/lib/ui";

/** The pictures of one episode. `pages` is empty today (no source yet): the stage then says so. A later task fills it. */
export type ReaderStageProps = { pages: string[]; emptyText: string; reportLabel: string; reportTitle: string; reportCatalog: string };

export function ReaderStage({ pages, emptyText, reportLabel, reportTitle, reportCatalog }: ReaderStageProps) {
  if (!pages.length) {
    return (
      <div role="status" className="grid min-h-[70vh] place-content-center gap-4 border-x border-border bg-secondary/40 px-6 text-center">
        <p className="text-lg font-bold">{emptyText}</p>
        <Link href={href("/report", { title: reportTitle, catalog: reportCatalog })} className="mx-auto inline-flex min-h-11 items-center text-sm font-bold underline">{reportLabel}</Link>
      </div>
    );
  }
  return (
    <div>
      {pages.map((src, i) => (
        <img key={src} src={src} alt="" width={800} height={1200} loading={i < 2 ? "eager" : "lazy"} className="block h-auto w-full bg-secondary" />
      ))}
    </div>
  );
}
