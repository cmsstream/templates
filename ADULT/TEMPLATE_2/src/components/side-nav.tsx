import { History, House, User } from "lucide-react";
import type { Channel } from "@/catalog";
import type { Facets } from "@/catalog/types";
import { LanguageMenu } from "@/kit/language-menu";
import { ModeToggle } from "@/kit/mode";
import type { Words } from "@/kit/text";
import type { MyWords } from "@/lib/words";
import { sortWord } from "@/lib/sorts";

const LIMIT = 6;

/** The left drawer (phones, tablets) and the narrow permanent sidebar (from 1280px): text links only. */
export function SideNav({ t, w, facets, channels, performers, dark }: {
  t: Words; w: MyWords; facets: Facets | null; channels: Channel[]; performers: Channel[]; dark: boolean;
}) {
  const groups = new Map<string, Facets["tags"]>();
  for (const tag of facets?.tags ?? []) groups.set(tag.group || w.tagGroupOther, [...(groups.get(tag.group || w.tagGroupOther) ?? []), tag]);
  return (
    <aside id="xv-side" className="xv-side" aria-label={w.mainMenu}>
      <nav>
        <ul className="xv-side-top">
          <li><a href="/"><House size={14} aria-hidden />{t.home}</a></li>
          <li><a href="/me"><User size={14} aria-hidden />{t.account}</a></li>
          <li><a href="/me#history"><History size={14} aria-hidden />{w.history}</a></li>
        </ul>
        {facets && facets.sorts.length > 0 && (
          <section>
            <p className="xv-sh">{w.sortBy}</p>
            <ul>{facets.sorts.map((s) => <li key={s}><a href={`/search?sort=${s}`}>{sortWord(w, s)}</a></li>)}</ul>
          </section>
        )}
        {channels.length > 0 && (
          <section>
            <p className="xv-sh">{w.channels}</p>
            <ul>
              {channels.slice(0, 10).map((c) => <li key={c.id}><a href={`/channel/${c.id}`} dir="auto">{c.name}</a></li>)}
              <li><a className="xv-all" href="/channels">{w.more} »</a></li>
            </ul>
          </section>
        )}
        {performers.length > 0 && (
          <section>
            <p className="xv-sh">{w.performers}</p>
            <ul>
              {performers.slice(0, 10).map((c) => <li key={c.id}><a href={`/performer/${c.id}`} dir="auto">{c.name}</a></li>)}
              <li><a className="xv-all" href="/performers">{w.more} »</a></li>
            </ul>
          </section>
        )}
        {[...groups].slice(0, 6).map(([group, list]) => (
          <section key={group}>
            <p className="xv-sh">{group}</p>
            <ul>{list.slice(0, LIMIT).map((tag) => <li key={tag.id}><a href={`/search?tag=${tag.id}`} dir="auto">{tag.name}</a></li>)}</ul>
          </section>
        ))}
        {groups.size > 0 && <p className="xv-side-all"><a className="xv-all" href="/tags">{w.allTags}</a></p>}
      </nav>
      <div className="xv-side-mode">
        <LanguageMenu t={t} className="kit-mode xv-mode" />
        <ModeToggle t={t} mainIsDark={dark} className="kit-mode xv-mode" />
        <span>{t.darkMode} / {t.lightMode}</span>
      </div>
    </aside>
  );
}
