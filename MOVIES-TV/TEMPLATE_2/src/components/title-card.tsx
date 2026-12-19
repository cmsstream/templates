import Link from "@/components/link";
import { pathOf } from "@/catalog";
import type { Title } from "@/catalog/types";
import { Still } from "@/components/still";
import { countryName, line, minutesText } from "@/lib/format";
import type { MyWords } from "@/lib/words";

/** The line under a still: only what the list gives. */
export const facts = (t: Title, language: string, w: MyWords) =>
  line([t.country && countryName(t.country, language), t.year, minutesText(t.minutes, w)]);

/** A still with its title and one line of facts. */
export function TitleCard({ title, language, w, ratio = "16/9", eager = false, sizes, level = "d3" }: {
  title: Title; language: string; w: MyWords; ratio?: string; eager?: boolean; sizes?: string; level?: "d3" | "d4";
}) {
  return (
    <Link href={pathOf(title)} className="mag-card" title={title.name}>
      <Still title={title} ratio={ratio} eager={eager} sizes={sizes} />
      <span className="mag-caption">
        <span className={`mag-display mag-${level} mag-clamp2`} dir="auto">{title.name}</span>
        <span className="mag-small-caps mag-clamp1">{facts(title, language, w)}</span>
      </span>
    </Link>
  );
}
