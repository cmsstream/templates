// The chapter list of a title: a compact table with pages (the page is in the address, so it renders on the server).
import Link from "@/components/link";
import type { Unit } from "@/catalog";
import { formatDate } from "@/lib/gallery";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";

const SIZE = 40;

function windowOf(page: number, last: number) {
  const set = new Set([1, last, page - 2, page - 1, page, page + 1, page + 2].filter((n) => n >= 1 && n <= last));
  return [...set].sort((a, b) => a - b);
}

export function Chapters({ id, units, page, newestFirst, m, language }: {
  id: string; units: Unit[]; page: number; newestFirst: boolean; t?: Words; m: MyWords; language: string;
}) {
  const ordered = newestFirst ? [...units].reverse() : units;
  const last = Math.max(1, Math.ceil(ordered.length / SIZE));
  const at = Math.min(page, last);
  const rows = ordered.slice((at - 1) * SIZE, at * SIZE);
  const to = (p: number, desc = newestFirst) => {
    const params = new URLSearchParams();
    if (p > 1) params.set("cp", String(p));
    if (desc) params.set("co", "desc");
    const text = params.toString();
    return `/title/${id}${text ? `?${text}` : ""}#chapters`;
  };
  return (
    <section id="chapters" className="eh-box" aria-labelledby="chapters-h">
      <div className="eh-box-head">
        <h2 id="chapters-h">{m.chapters} ({units.length})</h2>
        {units.length > 1 && (
          <Link href={to(1, !newestFirst)} prefetch={false} className="eh-linkish">{newestFirst ? m.orderOldest : m.orderNewest}</Link>
        )}
      </div>
      {units.length === 0 ? (
        <p className="eh-pad">{m.noChapters}</p>
      ) : (
        <>
          <table className="eh-table eh-chapters">
            <thead><tr><th>#</th><th>{m.chapterWord}</th><th>{m.colPosted}</th><th>{m.pagesWord}</th></tr></thead>
            <tbody>
              {rows.map((u) => (
                <tr key={u.id}>
                  <td className="c-num">{u.number}</td>
                  <td className="c-main">
                    <Link href={`/title/${id}/${encodeURIComponent(u.id)}`} prefetch={false} data-ad-click="episode">
                      {m.chapterWord} {u.number}{u.name ? ` — ${u.name}` : ""}
                    </Link>
                  </td>
                  <td className="c-date">{formatDate(u.date, language)}</td>
                  <td className="c-pages">{u.pages ?? ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {last > 1 && (
            <nav className="eh-pager" aria-label={m.chapters}>
              {windowOf(at, last).map((n, i, all) => (
                <span key={n}>
                  {i > 0 && n - all[i - 1] > 1 && <span aria-hidden="true">…</span>}
                  {n === at ? <strong aria-current="page">{n}</strong> : <Link href={to(n)} prefetch={false}>{n}</Link>}
                </span>
              ))}
            </nav>
          )}
        </>
      )}
    </section>
  );
}
