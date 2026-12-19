// A short list on the front page: kind label, title, stars.
import Link from "@/components/link";
import { pathOf, type Title } from "@/catalog";
import { KindLabel, Stars } from "./bits";
import type { Ctx } from "./results";

export function MiniList({ title, more, items, ctx }: { title: string; more: string; items?: Title[]; ctx: Ctx }) {
  if (!items?.length) return null;
  return (
    <section className="eh-box eh-mini" aria-label={title}>
      <h2><Link href={more} prefetch={false}>{title} ›</Link></h2>
      <ol>
        {items.map((item) => (
          <li key={item.id}>
            <KindLabel kind={item.kind} t={ctx.m} />
            <Link href={pathOf(item)} prefetch={false} title={item.name} dir="auto">{item.name}</Link>
            <Stars score={item.score} label={ctx.t.scoreWord} />
          </li>
        ))}
      </ol>
    </section>
  );
}
