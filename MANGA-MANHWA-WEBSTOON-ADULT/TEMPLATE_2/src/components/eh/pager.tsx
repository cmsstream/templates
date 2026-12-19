// "First / previous / page / next" bar, with a "jump to page" form (a plain GET form, no JavaScript needed).
import Link from "@/components/link";
import { href, type State, type View } from "@/lib/gallery";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";

export function Pager({ path, state, view, page, hasNext, t, m, id }: {
  path: string; state: State; view: View; page: number; hasNext: boolean; t: Words; m: MyWords; id: string;
}) {
  const at = (p: number) => href(path, { ...state, mode: view }, { page: p });
  if (page === 1 && !hasNext) return null;
  return (
    <nav className="eh-pager" aria-label={m.page}>
      {page > 1 ? <Link href={at(1)} prefetch={false} rel="first">{m.first}</Link> : <span aria-disabled="true">{m.first}</span>}
      {page > 1 ? <Link href={at(page - 1)} prefetch={false} rel="prev">‹ {t.previousShort}</Link> : <span aria-disabled="true">‹ {t.previousShort}</span>}
      <strong aria-current="page">{m.page} {page}</strong>
      {hasNext ? <Link href={at(page + 1)} prefetch={false} rel="next">{t.nextShort} ›</Link> : <span aria-disabled="true">{t.nextShort} ›</span>}
      <form action={path} method="get" className="eh-jump">
        {Object.entries({ ...state, mode: view }).map(([k, v]) => <input key={k} type="hidden" name={k} value={v} />)}
        <label htmlFor={id}>{m.jump}</label>
        <input id={id} type="number" name="page" min={1} max={500} defaultValue={page} className="eh-num" />
        <button type="submit" className="eh-btn">{m.go}</button>
      </form>
    </nav>
  );
}
