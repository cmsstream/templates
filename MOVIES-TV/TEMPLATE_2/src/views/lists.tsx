import Link from "@/components/link";
import { PageHead } from "@/components/page-head";
import type { Site } from "@/kit/cms";
import { countryName, decadeText, decades } from "@/lib/format";
import { myWords } from "@/lib/words";
import { BrowseView, loadBrowse, type BrowseData, type BrowseParams } from "@/views/browse";

/** A valid country code in capital letters, or null. */
export const countryCode = (value: string) => (/^[A-Z]{2}$/.test(value.toUpperCase()) ? value.toUpperCase() : null);

/** The first year of a decade ("1994" gives 1990), or null. */
export const decadeStart = (value: string) => {
  const year = Number(value);
  return /^\d{4}$/.test(value) && year >= 1890 && year <= 2100 ? Math.floor(year / 10) * 10 : null;
};

export const loadFilms = (site: Site, params: BrowseParams) => loadBrowse({ site, query: {}, params, fixedKind: "MOVIE" });
export const loadSeries = (site: Site, params: BrowseParams) => loadBrowse({ site, query: {}, params, fixedKind: "TV" });
export const loadCountry = (site: Site, code: string, params: BrowseParams) => loadBrowse({ site, query: { country: code }, params });
export const loadDecade = (site: Site, from: number, params: BrowseParams) =>
  loadBrowse({ site, query: { year: from, yearTo: from + 9 }, params });

export function FilmsView({ site, params, data }: { site: Site; params: BrowseParams; data: BrowseData }) {
  const w = myWords(site.language);
  return (
    <>
      <PageHead title={w.films}>
        <nav aria-label={w.byDecade} className="mag-seasons">
          <span className="mag-small-caps">{w.byDecade}</span>
          {decades().map((d) => <Link key={d} href={`/decade/${d}`} className="mag-link mag-num">{decadeText(d, w)}</Link>)}
        </nav>
      </PageHead>
      <BrowseView site={site} base="/films" query={{}} params={params} fixedKind="MOVIE" data={data} />
    </>
  );
}

export function SeriesView({ site, params, data }: { site: Site; params: BrowseParams; data: BrowseData }) {
  return (
    <>
      <PageHead title={myWords(site.language).series} />
      <BrowseView site={site} base="/series" query={{}} params={params} fixedKind="TV" data={data} />
    </>
  );
}

export function CountryView({ site, code, params, data }: { site: Site; code: string; params: BrowseParams; data: BrowseData }) {
  return (
    <>
      <PageHead eyebrow={myWords(site.language).byCountry} title={countryName(code, site.language)} />
      <BrowseView site={site} base={`/country/${code}`} query={{ country: code }} params={params} data={data} />
    </>
  );
}

export function DecadeView({ site, from, params, data }: { site: Site; from: number; params: BrowseParams; data: BrowseData }) {
  const w = myWords(site.language);
  return (
    <>
      <PageHead eyebrow={w.byDecade} title={decadeText(from, w)} />
      <BrowseView site={site} base={`/decade/${from}`} query={{ year: from, yearTo: from + 9 }} params={params} data={data} />
    </>
  );
}
