// The three result views (list, compact list, cover grid), the home columns, and helpers for titles.
import Link from "@/components/link";
import { BookOpen } from "lucide-react";
import { pathOf } from "@/catalog";
import type { Title } from "@/catalog/types";
import type { Words } from "@/kit/text";
import { enumWord, fill, type MyWords } from "@/lib/words";
import type { View } from "@/lib/search-query";
import { CountryTag, Cover, formats, StatusDot, Stats } from "./ui";

const CAST = new Set(["MAIN", "SUPPORTING", "BACKGROUND"]);
/** The authors are the staff of the catalog; characters have the roles MAIN, SUPPORTING, BACKGROUND. */
export const authorsOf = (t: Pick<Title, "people">) => t.people.filter((p) => !CAST.has(p.role));

type Common = { language: string; t: Words; w: MyWords };

function Meta({ item, language, w }: { item: Title; language: string; w: MyWords }) {
  const bits = [item.year ? String(item.year) : "", item.kind ? enumWord(w, item.kind) : "", item.count ? fill(w.chaptersCount, item.count) : ""].filter(Boolean);
  return <>{bits.join(" · ")}</>;
}

function ListItem({ item, language, t, w, first }: Common & { item: Title; first: boolean }) {
  const pills = [...item.genres.slice(0, 3), ...item.tags.slice(0, 4)];
  return (
    <li className="dex-card flex gap-3 p-2.5">
      <Link href={pathOf(item)} className="w-[4.5rem] flex-none sm:w-24" tabIndex={-1} aria-label={item.name}>
        <Cover src={item.cover} eager={first} />
      </Link>
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <CountryTag code={item.country} language={language} />
          <h3 className="dex-clamp min-w-0 text-[15px] font-bold leading-tight [-webkit-line-clamp:2]" title={item.name}>
            <Link href={pathOf(item)} className="block py-1 hover:underline" dir="auto">{item.name}</Link>
          </h3>
        </div>
        <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
          <StatusDot status={item.status} w={w} />
          <Meta item={item} language={language} w={w} />
          <Stats title={item} language={language} scoreLabel={t.scoreWord} usersLabel={t.users} />
        </div>
        {!!pills.length && (
          <div className="mt-1.5 flex flex-wrap gap-1">{pills.map((p) => <span key={p} className="dex-pill">{p}</span>)}</div>
        )}
        {item.text && <p className="dex-clamp mt-1.5 text-xs text-muted-foreground [-webkit-line-clamp:3]" dir="auto">{item.text}</p>}
      </div>
    </li>
  );
}

function CompactItem({ item, language, t, w }: Common & { item: Title }) {
  return (
    <li>
      <Link href={pathOf(item)} className="dex-row flex min-h-11 items-center gap-2.5 px-2 py-1">
        <span className="w-8 flex-none"><Cover src={item.cover} width={64} height={96} /></span>
        <CountryTag code={item.country} language={language} />
        <span className="min-w-0 flex-1 truncate text-[13px] font-semibold" title={item.name} dir="auto">{item.name}</span>
        <span className="hidden max-w-[22%] truncate text-[11px] text-muted-foreground lg:block">{item.genres.slice(0, 3).join(", ")}</span>
        <span className="hidden text-[11px] text-muted-foreground sm:block"><StatusDot status={item.status} w={w} /></span>
        <span className="hidden w-12 text-end text-[11px] text-muted-foreground md:block">{item.year ?? ""}</span>
        <span className="w-24 flex-none text-end"><Stats title={item} language={language} scoreLabel={t.scoreWord} usersLabel={t.users} /></span>
      </Link>
    </li>
  );
}

function GridItem({ item, language, w, first }: Common & { item: Title; first: boolean }) {
  return (
    <li className="min-w-0">
      <Link href={pathOf(item)} className="group block">
        <span className="relative block">
          <Cover src={item.cover} eager={first} className="transition-opacity group-hover:opacity-85" />
          <span className="absolute start-1 top-1"><CountryTag code={item.country} language={language} /></span>
        </span>
        <span className="dex-clamp mt-1.5 text-xs font-semibold leading-snug [-webkit-line-clamp:2]" title={item.name} dir="auto">{item.name}</span>
        <span className="block truncate text-[11px] text-muted-foreground">{item.status ? enumWord(w, item.status) : ""}{item.year ? ` · ${item.year}` : ""}</span>
      </Link>
    </li>
  );
}

export function ResultList({ items, view, ...c }: Common & { items: Title[]; view: View }) {
  if (view === "compact") {
    return <ul className="dex-card divide-y divide-border overflow-hidden">{items.map((item) => <CompactItem key={item.id} item={item} {...c} />)}</ul>;
  }
  if (view === "grid") {
    return (
      <ul className="grid grid-cols-3 gap-x-2.5 gap-y-3.5 sm:grid-cols-4 md:grid-cols-5 lg:grid-cols-6 xl:grid-cols-8">
        {items.map((item, i) => <GridItem key={item.id} item={item} first={i < 6} {...c} />)}
      </ul>
    );
  }
  return (
    <ul className="grid gap-2.5 xl:grid-cols-2">
      {items.map((item, i) => <ListItem key={item.id} item={item} first={i < 2} {...c} />)}
    </ul>
  );
}

/** One small row of the "latest updates" columns: tiny cover, title, chapters, year. */
export function UpdateRow({ item, language, w }: { item: Title; language: string; w: MyWords }) {
  const f = formats(language);
  return (
    <li>
      <Link href={pathOf(item)} className="dex-row flex min-h-11 items-center gap-2.5 rounded-[var(--kit-radius)] p-1.5">
        <span className="w-9 flex-none"><Cover src={item.cover} width={72} height={104} /></span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-1.5">
            <CountryTag code={item.country} language={language} />
            <span className="min-w-0 truncate text-[13px] font-semibold" title={item.name} dir="auto">{item.name}</span>
          </span>
          <span className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted-foreground">
            <BookOpen size={11} aria-hidden="true" />
            <span>{item.count ? fill(w.chaptersCount, f.compact(item.count)) : enumWord(w, item.kind || "MANGA")}</span>
          </span>
        </span>
        <span className="flex-none text-[11px] text-muted-foreground">{item.year ?? ""}</span>
      </Link>
    </li>
  );
}

/** A cover with only the title below, for the rows of the home page. */
export function CoverCard({ item, language, w }: { item: Title; language: string; w: MyWords }) {
  return (
    <li className="w-[7.25rem] sm:w-32">
      <Link href={pathOf(item)} className="group block">
        <span className="relative block">
          <Cover src={item.cover} className="transition-opacity group-hover:opacity-85" />
          <span className="absolute start-1 top-1"><CountryTag code={item.country} language={language} /></span>
        </span>
        <span className="dex-clamp mt-1.5 text-xs font-semibold leading-snug [-webkit-line-clamp:2]" title={item.name} dir="auto">{item.name}</span>
        <span className="sr-only">{item.status ? enumWord(w, item.status) : ""}</span>
      </Link>
    </li>
  );
}
