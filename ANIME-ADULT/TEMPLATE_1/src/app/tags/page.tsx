import type { Metadata } from "next";
import Link from "next/link";
import { facets as getFacets } from "@/catalog";
import { getSite } from "@/kit/cms";
import { labelsFor } from "@/lib/labels";
import { hrefOf } from "@/lib/params";
import { fill } from "@/lib/words";

export async function generateMetadata(): Promise<Metadata> {
  return { title: labelsFor(await getSite()).w.tags };
}

const SHOWN = 12;

/** The initials of a group name: "Theme-Romantic" gives "TR". */
const initials = (name: string) => (name.split(/[^\p{L}\p{N}]+/u).filter(Boolean).slice(0, 2).map((p) => p[0]).join("") || name.slice(0, 1)).toUpperCase();

export default async function TagsPage() {
  const site = await getSite();
  const { t, w } = labelsFor(site);
  const facets = await getFacets(site).catch(() => null);
  const groups = new Map<string, string[]>();
  for (const tag of facets?.tags ?? []) groups.set(tag.group || "-", [...(groups.get(tag.group || "-") ?? []), tag.name]);
  const list = [...groups.entries()].sort((a, b) => b[1].length - a[1].length);
  return (
    <div className="mx-auto flex max-w-[90rem] flex-col gap-5">
      <div>
        <h1 className="text-2xl font-bold md:text-3xl">{w.tagGroups}</h1>
        <p className="mt-1 text-muted-foreground">{w.tagsIntro}</p>
      </div>
      {!facets ? (
        <div role="alert" className="grid place-items-center gap-3 rounded-2xl border p-10 text-center">
          <p className="text-lg">{t.noCatalog}</p>
          <Link href="/tags" className="kit-button">{t.retry}</Link>
        </div>
      ) : (
        <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {list.map(([group, names], i) => (
            <li key={group} className="tag-card rounded-2xl border bg-card/70 p-4" style={{ "--n": i % 8 } as React.CSSProperties}>
              <div className="flex items-center gap-3">
                <span aria-hidden="true" className="tag-initials grid size-12 shrink-0 place-items-center rounded-xl text-lg font-extrabold">{initials(group === "-" ? w.tags : group)}</span>
                <div className="min-w-0">
                  <h2 className="truncate text-lg font-bold">{group === "-" ? w.tags : group}</h2>
                  <p className="text-sm text-muted-foreground">{fill(w.tagsInGroup, { n: names.length })}</p>
                </div>
              </div>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {names.slice(0, SHOWN).map((name) => <li key={name}><TagPill name={name} /></li>)}
              </ul>
              {names.length > SHOWN && (
                <details className="mt-2">
                  <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-muted-foreground hover:text-foreground">{w.moreTags}</summary>
                  <ul className="flex flex-wrap gap-1.5">
                    {names.slice(SHOWN).map((name) => <li key={name}><TagPill name={name} /></li>)}
                  </ul>
                </details>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function TagPill({ name }: { name: string }) {
  return (
    <Link href={hrefOf("/browse", {}, { tags: [name] })}
      className="inline-flex min-h-9 items-center rounded-full border px-3 text-sm hover:bg-secondary">{name}</Link>
  );
}
