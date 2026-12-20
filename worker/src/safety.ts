// README rule "18+: no title about minors", the same list as src/catalog/safety.ts of the adult templates. The Worker uses it
// for the SEO pages and for the answers of AdultEmbed and PornAPI. Do not remove or weaken it. Change the two files together.
const BLOCKED_TAGS = [
  "loli", "lolicon", "shota", "shotacon", "toddlercon", "primarily child cast", "primarily teen cast", "kindergarten", "child",
  "children", "minor", "underage", "school", "school club", "school life", "schoolgirl", "schoolboy", "teen", "teens", "teenager",
  "barely legal", "jailbait", "age regression", "mahou shoujo", "magical girl", "magical girls",
];
const BLOCKED_WORDS =
  /\b(lolis?|lolicon|shotas?|shotacon|under-?aged?|minors?|child(ren)?|kids?|toddlers?|pre-?teens?|teen[a-z]*|school-?(girl|boy)s?|jailbait|barely legal|(middle|high|elementary) school(er|ers)?|(1[0-7]|[5-9])[- ]?(years?[- ]old|yo|y\/o))\b/i;

export const tagIsBlocked = (tag: string) => BLOCKED_TAGS.includes(tag.trim().toLowerCase()) || BLOCKED_WORDS.test(tag);

/** True: an adult website must not show this title. */
export const isBlocked = (texts: (string | null | undefined)[], tags: string[]) =>
  tags.some(tagIsBlocked) || texts.some((text) => !!text && BLOCKED_WORDS.test(text));

type Name = string | { name?: string };
/** A video of AdultEmbed or PornAPI (or a performer: only the name). */
export type Video = {
  id?: number; title?: string; name?: string; description?: string; thumbnail?: string; poster?: string | { local_url?: string } | null; published_at?: string;
  tags?: Name[]; categories?: Name[]; studio?: Name | null; channel?: Name | null; // channel, release_date, poster.local_url: PornAPI
  release_date?: string;
};
/** Tags can be written like an address (barely-legal). */
const nameOf = (x: Name | null | undefined) => (typeof x === "string" ? x : x?.name ?? "").replace(/[-_]+/g, " ");
export const videoIsPermitted = (v: Video) =>
  !isBlocked([v.title, v.name, v.description, nameOf(v.studio), nameOf(v.channel)], [...(v.tags ?? []), ...(v.categories ?? [])].map(nameOf));

/** A title of cms_manga_api: Loli and Shota on no website, and an adult title only when it passes the rule. */
export const mangaIsPermitted = (m: { title?: string | null; title_romanized?: string | null; genres?: string[]; is_adult?: boolean }) =>
  !(m.genres ?? []).some((g) => /^(loli|shota)$/i.test(g)) && (!m.is_adult || !isBlocked([m.title, m.title_romanized], m.genres ?? []));
