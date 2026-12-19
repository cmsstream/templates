"use client";
// The search box: a framed panel with switches for kind and country, a wide field, and the advanced option table.
// It is a GET form: all state is in the address, and it works without JavaScript (only the tag tokens need it).
import { useState } from "react";
import { useSite } from "@/components/site-context";
import { TokenInput } from "./token-input";
import { TONE, countryLabel, kindLabel, sortLabel, statusLabel, type State, type View } from "@/lib/gallery";
import { myWords } from "@/lib/words";
import type { Facets } from "@/catalog/types";

export type PanelFacets = Pick<Facets, "kinds" | "countries" | "statuses" | "sorts"> & { genres: string[]; tags: string[] };

/** A group of switches. Honest rule: one on, or all on (none chosen), because the catalog takes one value per query. */
function Switches({ name, label, values, current, text, onChange }: {
  name: string; label: string; values: string[]; current: string; text: (v: string) => string; onChange: (v: string) => void;
}) {
  if (!values.length) return null;
  return (
    <fieldset className="eh-switches">
      <legend dir="auto">{label}</legend>
      {values.map((v) => (
        <label key={v} className="eh-switch" style={{ ["--shift" as string]: TONE[v] ?? 0 }} data-on={current === v || !current}>
          <input type="radio" name={name} value={v} checked={current === v} onChange={() => onChange(v)}
            onClick={() => current === v && onChange("")} />
          <span>{text(v)}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function SearchPanel({ facets, state, view, heading }: { facets: PanelFacets; state: State; view: View; heading: string }) {
  const { language, t } = useSite();
  const m = myWords(language);
  const [kind, setKind] = useState(state.kind ?? "");
  const [country, setCountry] = useState(state.country ?? "");
  const [q, setQ] = useState(state.q ?? "");
  const hasAdvanced = !!(state.status || state.minScore || state.year || state.yearTo || state.genres || state.tags || state.notTags);
  const [open, setOpen] = useState(hasAdvanced);
  const genres = new Set((state.genres ?? "").split(",").filter(Boolean));
  const split = (v?: string) => (v ? v.split(",") : []);

  return (
    <form action="/search" method="get" role="search" className="eh-panel" aria-label={heading}>
      <input type="hidden" name="mode" value={view} />
      <div className="eh-panel-row">
        <Switches name="kind" label={m.type} values={facets.kinds} current={kind} text={(v) => kindLabel(m, v)} onChange={setKind} />
        <Switches name="country" label={m.country} values={facets.countries} current={country} text={(v) => countryLabel(m, v)}
          onChange={setCountry} />
      </div>
      <div className="eh-panel-search">
        <input type="search" name="q" value={q} onChange={(e) => setQ(e.target.value)} placeholder={m.placeholder}
          aria-label={m.placeholder} maxLength={120} className="eh-field" />
        <button type="submit" className="eh-btn eh-btn-main">{m.searchBtn}</button>
        <a href="/search" className="eh-btn">{m.clearBtn}</a>
        <label className="eh-sort">
          <span>{t.sort}</span>
          <select name="sort" defaultValue={state.sort ?? ""}>
            <option value="">—</option>
            {facets.sorts.map((s) => <option key={s} value={s}>{sortLabel(m, s)}</option>)}
          </select>
        </label>
      </div>
      <details open={open} onToggle={(e) => setOpen(e.currentTarget.open)} className="eh-adv">
        <summary>{open ? m.hideAdvanced : m.showAdvanced}</summary>
        <table className="eh-opts">
          <tbody>
            <tr>
              <th scope="row"><label htmlFor="eh-score">{m.minScore}</label></th>
              <td><input id="eh-score" type="number" name="minScore" min={1} max={99} defaultValue={state.minScore} className="eh-num" /></td>
              <th scope="row"><label htmlFor="eh-year">{m.yearFrom}</label></th>
              <td>
                <input id="eh-year" type="number" name="year" min={1950} max={2100} defaultValue={state.year} className="eh-num" />
                {" – "}
                <input type="number" name="yearTo" min={1950} max={2100} defaultValue={state.yearTo} className="eh-num" aria-label={m.yearTo} />
              </td>
              <th scope="row"><label htmlFor="eh-status">{t.status}</label></th>
              <td>
                <select id="eh-status" name="status" defaultValue={state.status ?? ""}>
                  <option value="">{m.any}</option>
                  {facets.statuses.map((s) => <option key={s} value={s}>{statusLabel(m, s)}</option>)}
                </select>
              </td>
            </tr>
            <tr>
              <th scope="row">{m.tagsInclude}</th>
              <td colSpan={5}>
                <TokenInput name="tags" label={m.tagsInclude} hint={m.tagHint} removeLabel={m.removeTag} initial={split(state.tags)}
                  options={facets.tags} />
              </td>
            </tr>
            <tr>
              <th scope="row">{m.tagsExclude}</th>
              <td colSpan={5}>
                <TokenInput name="notTags" label={m.tagsExclude} hint={m.tagHint} removeLabel={m.removeTag} initial={split(state.notTags)}
                  options={facets.tags} />
              </td>
            </tr>
            <tr>
              <th scope="row">{t.genres}</th>
              <td colSpan={5}>
                <div className="eh-genres">
                  {facets.genres.map((g) => (
                    <label key={g}><input type="checkbox" name="genres" value={g} defaultChecked={genres.has(g)} /> <span>{g}</span></label>
                  ))}
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </details>
    </form>
  );
}
