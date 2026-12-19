/** Numbers and dates in the language of the website. */
export const number = (language: string, n: number) => new Intl.NumberFormat(language).format(n);

/** AniList scores are 0 to 100; the interface shows 0 to 10 with one decimal. */
export const scoreText = (language: string, score: number | null) =>
  score === null ? "" : new Intl.NumberFormat(language, { minimumFractionDigits: 1, maximumFractionDigits: 1 }).format(score / 10);
