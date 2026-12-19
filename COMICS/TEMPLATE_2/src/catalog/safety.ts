// README rule "18+: no title about minors". Every adult catalog uses this file. Do not remove or weaken it.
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
