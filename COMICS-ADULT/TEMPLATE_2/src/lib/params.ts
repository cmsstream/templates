// Small helpers for the address of a page: all the state of a list is in the search parameters.
export type SP = Record<string, string | string[] | undefined>;

export const one = (sp: SP, key: string) => {
  const value = sp[key];
  return (Array.isArray(value) ? value[0] : value) ?? "";
};

export const PER_PAGE = [24, 36, 48, 96];
export const DEFAULT_PER = 36;

export type ListParams = { q: string; maker: string; sort: string; page: number; per: number };

/** Read and clean the parameters of a list page. An unknown sort or page size falls back to the default. */
export function listParams(sp: SP, sorts: string[], fixedMaker = ""): ListParams {
  const per = Number(one(sp, "per"));
  const maker = fixedMaker || one(sp, "maker");
  return {
    q: one(sp, "q").trim().slice(0, 80),
    maker: /^\d{1,9}$/.test(maker) ? maker : "",
    sort: sorts.includes(one(sp, "sort")) ? one(sp, "sort") : sorts[0] ?? "updated",
    page: Math.min(500, Math.max(1, Math.floor(Number(one(sp, "page"))) || 1)),
    per: PER_PAGE.includes(per) ? per : DEFAULT_PER,
  };
}

/** A link with these parameters. Empty values are left out. */
export function href(path: string, params: Record<string, string | number | null | undefined>) {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) if (value !== undefined && value !== null && value !== "") search.set(key, String(value));
  const text = search.toString();
  return text ? `${path}?${text}` : path;
}

/** Replace {name} marks in a word. */
export const fill = (text: string, values: Record<string, string | number>) =>
  text.replace(/\{(\w+)\}/g, (all, key) => (key in values ? String(values[key]) : all));
