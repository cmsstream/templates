"use client";
import { Check, Minus, SlidersHorizontal, X } from "lucide-react";
import { useMemo, useRef, useState } from "react";
import { useSite } from "@/components/site-context";
import { fill } from "@/lib/words";

type Tag = { id: string; name: string; group: string };
type Genre = { id: string; name: string };
export type Chosen = { tags: string[]; notTags: string[]; genres: string[]; notGenres: string[] };
type Panel = "in" | "out" | "genres";

const toggle = (list: string[], value: string) => (list.includes(value) ? list.filter((v) => v !== value) : [...list, value]);
const without = (list: string[], value: string) => list.filter((v) => v !== value);

/** The tag-first filter: three panels in a full-height dialog. It sends a GET form, so the choice is in the address. */
export function TagDialog({ base, tags, genres, chosen, keep }: {
  base: string; tags: Tag[]; genres: Genre[]; chosen: Chosen; keep: Record<string, string>;
}) {
  const { t, w } = useSite();
  const dialog = useRef<HTMLDialogElement>(null);
  const [state, setState] = useState<Chosen>(chosen);
  const [panel, setPanel] = useState<Panel>("in");
  const [search, setSearch] = useState("");
  const count = state.tags.length + state.notTags.length + state.genres.length + state.notGenres.length;
  const initial = chosen.tags.length + chosen.notTags.length + chosen.genres.length + chosen.notGenres.length;

  const groups = useMemo(() => {
    const needle = search.trim().toLowerCase();
    const map = new Map<string, Tag[]>();
    for (const tag of tags) {
      if (needle && !tag.name.toLowerCase().includes(needle)) continue;
      map.set(tag.group || "-", [...(map.get(tag.group || "-") ?? []), tag]);
    }
    return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
  }, [tags, search]);
  const shownGenres = genres.filter((g) => !search.trim() || g.name.toLowerCase().includes(search.trim().toLowerCase()));

  function open() {
    setState(chosen);
    setSearch("");
    dialog.current?.showModal();
  }
  const close = () => dialog.current?.close();

  function pickTag(name: string, side: "in" | "out") {
    setState((s) => side === "in"
      ? { ...s, tags: toggle(s.tags, name), notTags: without(s.notTags, name) }
      : { ...s, notTags: toggle(s.notTags, name), tags: without(s.tags, name) });
  }
  function cycleGenre(name: string) {
    setState((s) => s.genres.includes(name)
      ? { ...s, genres: without(s.genres, name), notGenres: [...s.notGenres, name] }
      : s.notGenres.includes(name) ? { ...s, notGenres: without(s.notGenres, name) } : { ...s, genres: [...s.genres, name] });
  }

  const chip = (label: string, mode: "in" | "out" | "off", onClick: () => void) => (
    <button key={label} type="button" aria-pressed={mode !== "off"} onClick={onClick}
      className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 text-sm transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-[var(--brand)] ${mode === "out" ? "border-dashed line-through opacity-80" : ""}`}
      style={mode === "in" ? { background: "var(--brand)", color: "var(--brand-ink)", borderColor: "var(--brand)" } : undefined}>
      {mode === "in" && <Check size={14} aria-hidden="true" />}{mode === "out" && <Minus size={14} aria-hidden="true" />}
      <span className="sr-only">{mode === "in" ? w.included : mode === "out" ? w.excluded : ""}</span>{label}
    </button>
  );
  const tagList = (side: "in" | "out") => groups.length === 0
    ? <p className="p-2 text-muted-foreground">{w.noTagMatch}</p>
    : groups.map(([group, list]) => (
      <section key={group} className="mb-4" aria-label={group}>
        <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">{group === "-" ? w.tags : group}</h3>
        <div className="flex flex-wrap gap-1.5">
          {list.map((tag) => chip(tag.name, (side === "in" ? state.tags : state.notTags).includes(tag.id) ? side : "off", () => pickTag(tag.id, side)))}
        </div>
      </section>
    ));

  const tabs: [Panel, string][] = [["in", w.includeTags], ["out", w.excludeTags], ["genres", w.genresPanel]];
  const show = (p: Panel) => (panel === p ? "flex" : "hidden") + " lg:flex";
  const box = "min-h-0 flex-1 flex-col overflow-hidden rounded-2xl border bg-card/60";
  return (
    <>
      <button type="button" onClick={open} aria-haspopup="dialog"
        className="inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-bold shadow-md hover:brightness-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--brand)]"
        style={{ background: "var(--brand)", color: "var(--brand-ink)" }}>
        <SlidersHorizontal size={20} aria-hidden="true" />{w.openFilters}
        {initial > 0 && <span className="grid min-w-6 place-items-center rounded-full bg-black/25 px-1.5 text-sm">{initial}</span>}
      </button>
      <dialog ref={dialog} aria-labelledby="tag-dialog-title" className="tag-dialog"
        onClick={(e) => { if (e.target === dialog.current) close(); }}>
        <form method="get" action={base} className="flex h-full min-h-0 flex-col gap-3 p-3 md:p-5">
          {Object.entries(keep).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
          {state.tags.map((v) => <input key={`t${v}`} type="hidden" name="tags" value={v} />)}
          {state.notTags.map((v) => <input key={`n${v}`} type="hidden" name="notTags" value={v} />)}
          {state.genres.map((v) => <input key={`g${v}`} type="hidden" name="genres" value={v} />)}
          {state.notGenres.map((v) => <input key={`x${v}`} type="hidden" name="notGenres" value={v} />)}
          <div className="flex items-center gap-3">
            <h2 id="tag-dialog-title" className="min-w-0 flex-1 truncate text-xl font-bold">{w.openFilters}</h2>
            <p role="status" aria-live="polite" className="rounded-full bg-secondary px-3 py-1 text-sm font-semibold">{fill(w.chosenCount, { n: count })}</p>
            <button type="button" onClick={close} aria-label={t.close} title={t.close} className="grid size-11 place-items-center rounded-full border hover:bg-secondary">
              <X size={20} aria-hidden="true" />
            </button>
          </div>
          <input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={w.searchInTags} aria-label={w.searchInTags}
            className="min-h-11 w-full rounded-full border bg-card px-4 text-base outline-none focus:ring-2 focus:ring-[var(--brand)]" />
          <div role="group" aria-label={w.openFilters} className="grid grid-cols-3 gap-1 rounded-full bg-secondary p-1 lg:hidden">
            {tabs.map(([id, label]) => (
              <button key={id} type="button" aria-pressed={panel === id} onClick={() => setPanel(id)}
                className="min-h-10 truncate rounded-full px-2 text-sm font-semibold aria-pressed:bg-[var(--brand)] aria-pressed:text-[var(--brand-ink)]" dir="auto">{label}</button>
            ))}
          </div>
          <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-3">
            <section className={`${box} ${show("in")}`} aria-label={w.includeTags}>
              <h3 className="hidden border-b px-4 py-3 font-bold lg:block">{w.includeTags}</h3>
              <div className="relative min-h-0 flex-1 overflow-y-auto p-3">{tagList("in")}</div>
            </section>
            <section className={`${box} ${show("out")}`} aria-label={w.excludeTags}>
              <h3 className="hidden border-b px-4 py-3 font-bold lg:block">{w.excludeTags}</h3>
              <div className="relative min-h-0 flex-1 overflow-y-auto p-3">{tagList("out")}</div>
            </section>
            <section className={`${box} ${show("genres")}`} aria-label={w.genresPanel}>
              <h3 className="hidden border-b px-4 py-3 font-bold lg:block">{w.genresPanel}</h3>
              <div className="relative min-h-0 flex-1 overflow-y-auto p-3">
                <p className="mb-3 text-sm text-muted-foreground">{w.tapToCycle}</p>
                <div className="flex flex-wrap gap-1.5">
                  {shownGenres.map((g) => chip(g.name, state.genres.includes(g.id) ? "in" : state.notGenres.includes(g.id) ? "out" : "off", () => cycleGenre(g.id)))}
                </div>
                {shownGenres.length === 0 && <p className="p-2 text-muted-foreground">{w.noTagMatch}</p>}
              </div>
            </section>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button type="button" onClick={() => setState({ tags: [], notTags: [], genres: [], notGenres: [] })}
              className="min-h-11 rounded-full border px-5 font-semibold hover:bg-secondary">{t.reset}</button>
            <button type="submit" className="kit-button !rounded-full px-7">{w.apply}</button>
          </div>
        </form>
      </dialog>
    </>
  );
}
