import Link from "@/components/link";
import type { Person } from "@/catalog";

export type Fact = { key: string; label: string; value: React.ReactNode };

/** The facts table of a title: label on one side, value on the other, thin separators. Empty values are left out. */
export function Facts({ rows }: { rows: Fact[] }) {
  const shown = rows.filter((row) => row.value !== "" && row.value !== null && row.value !== undefined);
  if (!shown.length) return null;
  return (
    <dl className="lb-facts">
      {shown.map((row) => (
        <div key={row.key} className="lb-fact">
          <dt dir="auto">{row.label}</dt>
          <dd>{row.value}</dd>
        </div>
      ))}
    </dl>
  );
}

/** Credits grouped by role ("writer, penciler" gives two roles). The role words are the catalog's own. */
export function Credits({ people, title, fallback }: { people: Person[]; title: string; fallback: string }) {
  const roles = new Map<string, string[]>();
  for (const person of people.filter((p) => p.role !== "character")) {
    for (const raw of person.role.split(",")) {
      const role = raw.trim() === "creator" || !raw.trim() ? fallback : raw.trim();
      const names = roles.get(role) ?? [];
      if (!names.includes(person.name)) names.push(person.name);
      roles.set(role, names);
    }
  }
  if (!roles.size) return null;
  return (
    <section className="lb-block" aria-label={title}>
      <h2 className="lb-block-title" dir="auto">{title}</h2>
      <dl className="lb-facts lb-credits">
        {[...roles].map(([role, names]) => (
          <div key={role} className="lb-fact">
            <dt className="lb-role">{role}</dt>
            <dd>{names.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

/** A row of small tags (characters, story arcs). */
export function Tags({ title, items }: { title: string; items: { id: string; name: string; href?: string }[] }) {
  if (!items.length) return null;
  return (
    <section className="lb-block" aria-label={title}>
      <h2 className="lb-block-title" dir="auto">{title}</h2>
      <ul className="lb-tags">
        {items.map((item) => (
          <li key={item.id}>{item.href ? <Link href={item.href} dir="auto">{item.name}</Link> : <span dir="auto">{item.name}</span>}</li>
        ))}
      </ul>
    </section>
  );
}
