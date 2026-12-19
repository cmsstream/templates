// README rule "18+: no title about minors", the same list as src/catalog/safety.ts of the adult templates. The Worker uses it
// for the SEO pages and for the answers of the porn_worker (CMS/core/porn_worker.js has the same list). Do not remove or weaken it. Change the two files together.
const BLOCKED_TAGS = [
  "loli", "lolicon", "shota", "shotacon", "toddlercon", "primarily child cast", "primarily teen cast", "kindergarten", "child",
  "children", "minor", "underage", "school", "school club", "school life", "schoolgirl", "schoolboy", "teen", "teens", "teenager",
  "barely legal", "jailbait", "age regression", "mahou shoujo", "magical girl", "magical girls",
];
const BLOCKED_WORDS =
  /\b(lolis?|lolicon|shotas?|shotacon|under-?aged?|minors?|child(ren)?|kids?|toddlers?|pre-?teens?|teen(s|age|aged|ager|agers)?|school-?(girl|boy)s?|jailbait|barely legal|(middle|high|elementary) school(er|ers)?|(1[0-7]|[5-9])[- ]?(years?[- ]old|yo|y\/o))\b/i;

export const tagIsBlocked = (tag: string) => BLOCKED_TAGS.includes(tag.trim().toLowerCase()) || BLOCKED_WORDS.test(tag);

/** True: an adult website must not show this title. */
export const isBlocked = (texts: (string | null | undefined)[], tags: string[]) =>
  tags.some(tagIsBlocked) || texts.some((text) => !!text && BLOCKED_WORDS.test(text));

/** One video (or channel, performer) of the porn_worker. */
export type Video = {
  id?: string; title?: string; original?: string; text?: string; name?: string; tags?: string[]; image?: string; date?: string;
};
export const videoIsPermitted = (v: Video) => !isBlocked([v.title, v.original, v.text, v.name], v.tags ?? []);
