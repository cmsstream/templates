// Text helpers of the adult anime sources: titles are compared after removing HTML, case, accents and punctuation.
export function decodeEntities(value) {
  return String(value ?? "").replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (code, name) => {
    const key = name.toLowerCase();
    if (key === "amp") return "&";
    if (key === "quot") return '"';
    if (key === "apos" || key === "#39" || key === "#039") return "'";
    if (key === "lt") return "<";
    if (key === "gt") return ">";
    if (key === "nbsp") return " ";
    if (key[0] === "#") {
      const n = key[1] === "x" ? parseInt(key.slice(2), 16) : Number(key.slice(1));
      return Number.isFinite(n) && n > 0 && n <= 0x10ffff ? String.fromCodePoint(n) : " ";
    }
    return code;
  });
}

export function plain(value) {
  return decodeEntities(String(value ?? "").replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

export function normalizeTitle(value) {
  return decodeEntities(value)
    .normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
    .toLowerCase().replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

const tokensOf = (value) => normalizeTitle(value).split(" ").filter(Boolean);

/** How close a site title is to the AniList title: 1 = the same, 0 = nothing in common. */
export function titleScore(query, candidate) {
  const q = normalizeTitle(query);
  const c = normalizeTitle(candidate);
  if (!q || !c) return 0;
  if (q === c) return 1;
  const qs = [...new Set(tokensOf(q))];
  const cs = [...new Set(tokensOf(c))];
  if (!qs.length || !cs.length) return 0;
  const qSet = new Set(qs);
  const cSet = new Set(cs);
  let common = 0;
  for (const token of qSet) if (cSet.has(token)) common++;
  const coverage = common / qSet.size;
  const precision = common / cSet.size;
  const jaccard = common / (qSet.size + cSet.size - common);
  let score = 0.55 * coverage + 0.25 * precision + 0.2 * jaccard;
  if (c.includes(q) || q.includes(c)) score = Math.max(score, 0.82 + 0.12 * precision);
  if (coverage === 1) score = Math.max(score, 0.9 - 0.04 * Math.max(0, cSet.size - qSet.size));
  return Math.min(1, score);
}

export const escapeRegex = (value) => String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
