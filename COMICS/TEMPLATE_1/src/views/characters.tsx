import { characters } from "@/catalog";
import { CharacterCard, Empty, PageBand, Pager } from "@/components/cards";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { href, pageOf } from "@/lib/format";
import { myWords } from "@/lib/words";

const PER = 24;

export type CharactersParams = { q?: string; page?: string };

export async function loadCharacters(_site: Site, p: CharactersParams) {
  const q = (p.q ?? "").trim().slice(0, 80);
  const page = pageOf(p.page);
  const items = await characters(q, page, PER).catch(() => null);
  return { q, page, items };
}
export type CharactersData = Awaited<ReturnType<typeof loadCharacters>>;

export function CharactersView({ site, data }: { site: Site; data: CharactersData }) {
  const t = wordsFor(site.language), w = myWords(site.language);
  const { q, page, items } = data;
  const hrefFor = (n: number) => href("/characters", { q, page: n > 1 ? n : undefined });
  return (
    <>
      <PageBand title={t.characters} text={w.menuCharactersDesc}>
        <form action="/characters" role="search" className="cx-form">
          <input className="cx-field grow" type="search" name="q" defaultValue={q} placeholder={t.searchPlaceholder} aria-label={t.searchFor} />
          <button className="cx-btn">{t.find}</button>
        </form>
      </PageBand>
      <div className="cx-wrap cx-section">
        {!items ? <Empty text={t.noCatalog} link={hrefFor(page)} label={t.retry} />
          : items.length === 0 ? <Empty text={w.noCharacters} link="/characters" label={t.reset} />
          : <ul className="cx-grid" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(10rem, 1fr))" }}>
            {items.map((c) => <li key={c.id}><CharacterCard c={c} w={w} language={site.language} /></li>)}
          </ul>}
        <Pager page={page} hasNext={(items?.length ?? 0) >= PER} hrefFor={hrefFor} previous={t.previous} next={t.next} />
      </div>
    </>
  );
}
