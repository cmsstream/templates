"use client";
import Link from "@/components/link";
import { Trash2, X } from "lucide-react";
import { useSite } from "@/components/site-context";
import { Cover } from "@/components/ui";
import { useFavorites } from "@/kit/favorites";
import { useHistory } from "@/lib/history";
import { myWords } from "@/lib/words";

/** The library (favorites) and the reading history. They stay in this browser. */
export function MyList() {
  const { t, language } = useSite();
  const w = myWords(language);
  const { favorites, toggle } = useFavorites();
  const { history, clear } = useHistory();
  const date = (iso: string) => { try { return new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(new Date(iso)); } catch { return ""; } };
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-lg font-extrabold tracking-tight">{w.myLibrary}</h1>
      <p className="-mt-4 text-xs text-muted-foreground">{t.localNote}</p>
      <section aria-labelledby="lib">
        <h2 id="lib" className="mb-2 text-[15px] font-extrabold">{w.library} <span className="text-xs font-normal text-muted-foreground">({favorites.length})</span></h2>
        {favorites.length ? (
          <ul className="grid grid-cols-3 gap-2.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
            {favorites.map((f) => (
              <li key={f.id} className="relative min-w-0">
                <Link href={`/title/${f.id}`} className="block"><Cover src={f.poster} /><span className="dex-clamp mt-1 text-xs font-semibold [-webkit-line-clamp:2]" title={f.title} dir="auto">{f.title}</span></Link>
                <button type="button" onClick={() => toggle({ id: f.id, title: f.title, poster: f.poster })} aria-label={`${w.remove}: ${f.title}`} title={w.remove}
                  className="dex-icon-btn absolute end-1 top-1 !h-7 !w-7 bg-background/85"><X size={14} /></button>
              </li>
            ))}
          </ul>
        ) : <p className="dex-card p-4 text-sm text-muted-foreground">{w.emptyLibrary}</p>}
      </section>
      <section aria-labelledby="hist">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h2 id="hist" className="text-[15px] font-extrabold">{w.readingHistory} <span className="text-xs font-normal text-muted-foreground">({history.length})</span></h2>
          {!!history.length && <button type="button" className="dex-btn" onClick={clear}><Trash2 size={13} aria-hidden="true" />{w.clearHistory}</button>}
        </div>
        {history.length ? (
          <ul className="dex-card divide-y divide-border overflow-hidden">
            {history.map((h) => (
              <li key={h.id}>
                <Link href={h.path} className="dex-row flex min-h-12 items-center gap-3 px-2 py-1.5">
                  <span className="w-8 flex-none"><Cover src={h.poster} width={64} height={96} /></span>
                  <span className="min-w-0 flex-1 truncate text-[13px] font-semibold" title={h.title} dir="auto">{h.title}</span>
                  {h.unit && <span className="flex-none text-[11px] text-muted-foreground">{w.chShort} {h.unit}</span>}
                  <span className="hidden w-24 flex-none text-end text-[11px] text-muted-foreground sm:block">{date(h.at)}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : <p className="dex-card p-4 text-sm text-muted-foreground">{w.emptyHistory}</p>}
      </section>
    </div>
  );
}
