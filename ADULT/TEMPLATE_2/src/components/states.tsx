import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";

/** The catalog does not answer: the frame stays, the page says it and offers a retry. */
export function DownNote({ t, href }: { t: Words; href: string }) {
  return (
    <div className="xv-empty" role="status">
      <p>{t.noCatalog}</p>
      <p><a href={href}>{t.retry}</a></p>
    </div>
  );
}

export function EmptyNote({ t, w, reset }: { t: Words; w: MyWords; reset?: string }) {
  return (
    <div className="xv-empty" role="status">
      <p>{t.nothing}</p>
      <p>{w.noResultsHelp}</p>
      <p>
        {reset && <><a href={reset}>{t.reset}</a>{" · "}</>}
        <a href="/tags">{w.allTags}</a>
      </p>
    </div>
  );
}
