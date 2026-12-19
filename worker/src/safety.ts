// README rule "18+: no title about minors", the same list as src/catalog/safety.ts of the adult templates. The Worker uses it
// for the SEO pages and for the answers of ThePornDB. Do not remove or weaken it. Change the two files together.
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

type Performer = { parent?: { extras?: { birthday?: string } }; extra?: { birthday?: string } };
export type Scene = {
  id?: string | number; _id?: string | number; title?: string; description?: string; date?: string; tags?: { name: string }[];
  performers?: Performer[]; site?: { name?: string }; background?: Record<string, string>; image?: string;
};

/** A scene of ThePornDB: the rule above, and no performer who was under 18 at the date of the scene. */
export function sceneIsPermitted(s: Scene) {
  const young = (s.performers ?? []).some((p) => {
    const birthday = p.parent?.extras?.birthday ?? p.extra?.birthday;
    if (!birthday || !s.date) return false;
    const adultFrom = new Date(birthday);
    adultFrom.setUTCFullYear(adultFrom.getUTCFullYear() + 18);
    return new Date(s.date) < adultFrom;
  });
  return !young && !isBlocked([s.title, s.description], (s.tags ?? []).map((t) => t.name));
}
