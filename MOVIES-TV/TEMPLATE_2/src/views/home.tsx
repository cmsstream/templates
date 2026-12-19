import Link from "@/components/link";
import { details, facets, list, pathOf, type Details, type Page, type Title } from "@/catalog";
import { CountryList } from "@/components/country-list";
import { Down } from "@/components/empty";
import { ScrollRow } from "@/components/scroll-row";
import { Still } from "@/components/still";
import { TitleCard } from "@/components/title-card";
import type { Site } from "@/kit/cms";
import { wordsFor } from "@/kit/text";
import { countryName, dayNumber, decadeText, decades, line, minutesText, scoreText } from "@/lib/format";
import { myWords } from "@/lib/words";

// 7 stills in an uneven grid: 7+5, 4+4+4, 5+7 (of 12 columns).
const SPANS = ["mag-s7", "mag-s5", "mag-s4", "mag-s4", "mag-s4", "mag-s5", "mag-s7"];
const RATIOS = ["16/10", "4/3", "4/3", "4/3", "4/3", "4/3", "16/10"];

function SectionHead({ n, title, href, more }: { n: number; title: string; href?: string; more?: string }) {
  return (
    <div className="mag-section-head">
      <span className="mag-small-caps mag-num">{String(n).padStart(2, "0")}</span>
      <h2 className="mag-display" dir="auto">{title}</h2>
      {href && more && <Link href={href} className="mag-link mag-small-caps">{more}</Link>}
    </div>
  );
}

export type HomeData = {
  films: Page<Title> | null; shows: Page<Title> | null; filters: Awaited<ReturnType<typeof facets>> | null; today: Title | undefined; full: Details | null;
};

/** The lists of the home page, and the film of the day (the server and the browser use it). */
export async function loadHome(site: Site): Promise<HomeData> {
  const [films, shows, filters] = await Promise.all([
    list(site, { kind: "MOVIE" }).catch(() => null),
    list(site, { kind: "TV" }).catch(() => null),
    facets(site).catch(() => null),
  ]);
  // The film of the day: chosen from the trending list by the date, so it stays the same for the whole day.
  const candidates = (films?.items ?? []).filter((x) => x.banner);
  const pool = candidates.length ? candidates : (shows?.items ?? []).filter((x) => x.banner);
  const today: Title | undefined = pool.length ? pool[dayNumber() % pool.length] : undefined;
  const full = today ? await details(site, today.id).catch(() => null) : null;
  return { films, shows, filters, today, full };
}

export function HomeView({ site, data }: { site: Site; data: HomeData }) {
  const t = wordsFor(site.language);
  const w = myWords(site.language);
  const { films, shows, filters, today, full } = data;
  if (!films && !shows) {
    return <><h1 className="mag-display mag-d1 mag-page-head" dir="auto">{site.name}</h1><Down t={t} href="/" /></>;
  }
  const director = full?.people.filter((p) => p.role === "Director").map((p) => p.name).join(", ") ?? "";
  const rest = (films?.items ?? []).filter((x) => x.id !== today?.id).slice(0, 7);
  const countries = (filters?.countries ?? []).map((code) => ({ code, name: countryName(code, site.language) }))
    .sort((a, b) => a.name.localeCompare(b.name, site.language));
  const tv = (shows?.items ?? []).slice(0, 10);

  return (
    <>
      {today ? (
        <section className="mag-fotd" aria-labelledby="fotd">
          <Link href={pathOf(today)} className="mag-card" aria-label={today.name}>
            <Still title={today} eager className="mag-fotd-still" sizes="100vw" />
          </Link>
          <div className="mag-fotd-text">
            <div>
              <p className="mag-small-caps">{w.filmOfTheDay}</p>
              <h1 id="fotd" className="mag-display mag-d1" style={{ marginTop: "0.5rem" }}>
                <Link href={pathOf(today)} dir="auto">{today.name}</Link>
              </h1>
              <p className="mag-small-caps" style={{ marginTop: "0.9rem" }}>
                {line([director, today.country && countryName(today.country, site.language), today.year, minutesText(full?.minutes ?? today.minutes, w)])}
              </p>
            </div>
            {today.text && <p className="mag-body mag-clamp2" style={{ WebkitLineClamp: 4 }} dir="auto">{today.text}</p>}
          </div>
        </section>
      ) : <h1 className="mag-display mag-d1 mag-page-head" dir="auto">{site.name}</h1>}

      {rest.length > 0 && (
        <section className="mag-section">
          <SectionHead n={1} title={w.nowShowing} href="/films" more={w.films} />
          <ul className="mag-grid12" style={{ listStyle: "none", padding: 0, margin: 0 }}>
            {rest.map((item, i) => (
              <li key={item.id} className={SPANS[i]}>
                <TitleCard title={item} language={site.language} w={w} ratio={RATIOS[i]} sizes="(min-width: 768px) 50vw, 100vw" />
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="mag-section">
        <SectionHead n={2} title={w.byDecade} href="/films" more={w.films} />
        <ScrollRow label={w.byDecade}>
          {decades().map((d) => (
            <Link key={d} href={`/decade/${d}`} className="mag-decade">
              <span className="mag-small-caps mag-num">{d}–{d + 9}</span>
              <span className="mag-display">{decadeText(d, w)}</span>
            </Link>
          ))}
        </ScrollRow>
      </section>

      {countries.length > 0 && (
        <section className="mag-section">
          <SectionHead n={3} title={w.byCountry} />
          <CountryList entries={countries} label={w.byCountry} />
        </section>
      )}

      {tv.length > 0 && (
        <section className="mag-section">
          <SectionHead n={4} title={w.series} href="/series" more={w.series} />
          <table className="mag-table">
            <thead>
              <tr className="mag-small-caps">
                <th scope="col">{w.titleCol}</th><th scope="col">{t.year}</th>
                <th scope="col" className="mag-hide-sm">{w.countryWord}</th><th scope="col">{t.scoreWord}</th>
              </tr>
            </thead>
            <tbody>
              {tv.map((s) => (
                <tr key={s.id}>
                  <td><Link href={pathOf(s)} title={s.name} dir="auto">{s.name}</Link></td>
                  <td className="mag-num mag-muted">{s.year}</td>
                  <td className="mag-muted mag-hide-sm">{s.country && countryName(s.country, site.language)}</td>
                  <td className="mag-num mag-muted">{scoreText(s.score)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </>
  );
}
