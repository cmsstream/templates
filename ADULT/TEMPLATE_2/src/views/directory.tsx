import { Search, User } from "lucide-react";
import { channels as askChannels, performers as askPerformers } from "@/catalog";
import { Pager } from "@/components/pager";
import { DownNote, EmptyNote } from "@/components/states";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countText } from "@/lib/format";
import { myWords } from "@/lib/words";
import type { Raw } from "./home";

export type Kind = "channel" | "performer";
const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const LETTERS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");

export async function loadDirectory(_site: Site, kind: Kind, raw: Raw) {
  const q = one(raw.q).trim().slice(0, 80);
  const letter = /^[A-Za-z]$/.test(one(raw.letter)) ? one(raw.letter).toUpperCase() : "";
  const page = Math.min(200, Math.max(1, Math.floor(Number(one(raw.page))) || 1));
  const found = await (kind === "channel" ? askChannels : askPerformers)(q, page, letter).catch(() => null);
  return { kind, q, letter, found };
}
export type DirectoryData = Awaited<ReturnType<typeof loadDirectory>>;

/** /channels and /performers: a letter bar and a dense list of names with a small picture. */
export function DirectoryView({ site, data }: { site: Site; data: DirectoryData }) {
  const { kind, q, letter, found } = data;
  const t = wordsFor(site.language), w = myWords(site.language);
  const base = kind === "channel" ? "/channels" : "/performers";
  const href = (patch: { letter?: string; page?: number }) => {
    const p = new URLSearchParams();
    const l = patch.letter ?? letter;
    if (q) p.set("q", q);
    if (l) p.set("letter", l);
    if (patch.page && patch.page > 1) p.set("page", String(patch.page));
    return p.size ? `${base}?${p}` : base;
  };
  const title = kind === "channel" ? w.channels : w.performers;
  const pager = found && <Pager page={found.page} hasNext={found.hasNext} total={found.total} perPage={48} href={(n) => href({ page: n })} w={w} language={site.language} />;
  return (
    <>
      <div className="xv-bar">
        <h1 className="xv-h1">{title}{found?.total ? <small>{countText(found.total, site.language)}</small> : null}</h1>
        {pager}
      </div>
      <form action={base} method="get" role="search" className="xv-mini-search">
        {letter && <input type="hidden" name="letter" value={letter} />}
        <input type="search" name="q" defaultValue={q} aria-label={`${t.search}: ${title}`} placeholder={title} maxLength={80} />
        <button type="submit" aria-label={t.search}><Search size={14} aria-hidden /></button>
      </form>
      <nav className="xv-letters" aria-label={w.letters}>
        <a href={href({ letter: "" }).replace(/([?&])letter=[^&]*&?/, "$1").replace(/[?&]$/, "")} aria-current={!letter ? "true" : undefined}>{w.all}</a>
        {LETTERS.map((l) => <a key={l} href={href({ letter: l, page: 1 })} aria-current={l === letter ? "true" : undefined}>{l}</a>)}
      </nav>
      {!found ? <DownNote t={t} href={href({})} /> : found.items.length === 0 ? <EmptyNote t={t} w={w} reset={base} /> : (
        <>
          <ul className="xv-names">
            {found.items.map((c) => (
              <li key={c.id}>
                <a href={`/${kind}/${c.id}`} title={c.name}>
                  {c.image ? <img src={c.image} alt="" width={28} height={28} loading="lazy" decoding="async" /> : <span className="xv-face"><User size={14} aria-hidden /></span>}
                  <span dir="auto">{c.name}</span>
                </a>
              </li>
            ))}
          </ul>
          <div className="xv-pager-foot">{pager}</div>
        </>
      )}
    </>
  );
}
