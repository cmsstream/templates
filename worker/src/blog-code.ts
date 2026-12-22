// The code of a blog post (HTML, CSS, JavaScript from the CMS) inside a page of the BLOG template, without damage to the page:
//   CSS   each selector works only inside #cms-post; html, body and :root mean the post
//   HTML  the tags of a complete document go away; a tag without its end (or an end too many) stays inside the post
// Plain string code: it runs on Cloudflare and in the Node tests.
export const POST_ID = "cms-post";
const ROOT = `#${POST_ID}#${POST_ID}`; // two times: stronger than all the CSS of the template

// --- CSS ------------------------------------------------------------------------------------------------------------

/** Copy one string, url(...) or comment that starts at i. null: something else. */
function token(css: string, i: number): { text: string; end: number } | null {
  if (css.startsWith("/*", i)) {
    const end = css.indexOf("*/", i + 2);
    return { text: " ", end: end < 0 ? css.length : end + 2 };
  }
  const c = css[i];
  if (c === "\\") return { text: css.slice(i, i + 2), end: i + 2 };
  if (c === '"' || c === "'") {
    let j = i + 1;
    while (j < css.length && css[j] !== c && css[j] !== "\n") j += css[j] === "\\" ? 2 : 1;
    return css[j] === c ? { text: css.slice(i, j + 1), end: j + 1 } : { text: css.slice(i, j) + c, end: Math.min(j, css.length) };
  }
  const url = /^url\(\s*(?!["'\s])[^)]*\)/i.exec(css.slice(i, i + 4).toLowerCase() === "url(" ? css.slice(i) : "");
  return url ? { text: url[0], end: i + url[0].length } : null;
}

type Rule = { prelude: string; block: string | null };

/** The rules of one level: the text before { or ;, and the content of the block. An end brace too many is ignored. */
function rulesOf(css: string): Rule[] {
  const rules: Rule[] = [];
  let prelude = "", i = 0;
  const flush = (block: string | null) => {
    if (prelude.trim()) rules.push({ prelude: prelude.trim(), block });
    prelude = "";
  };
  while (i < css.length) {
    const found = token(css, i);
    if (found) { prelude += found.text; i = found.end; continue; }
    const c = css[i++];
    if (c === ";") flush(null);
    else if (c === "{") {
      let depth = 1, block = "";
      while (i < css.length) {
        const inner = token(css, i);
        if (inner) { block += inner.text; i = inner.end; continue; }
        const b = css[i++];
        if (b === "{") depth++;
        if (b === "}" && --depth === 0) break;
        block += b;
      }
      flush(block + "}".repeat(Math.max(0, depth - 1)));
    } else if (c !== "}") prelude += c;
  }
  return rules;
}

/** Split a list of selectors at its commas, not at the commas in (...) or [...]. */
function selectorsOf(list: string): string[] {
  const parts = [""];
  let depth = 0;
  for (let i = 0; i < list.length;) {
    const found = token(list, i);
    if (found) { parts[parts.length - 1] += found.text; i = found.end; continue; }
    const c = list[i++];
    if (c === "(" || c === "[") depth++;
    if (c === ")" || c === "]") depth--;
    if (c === "," && depth === 0) parts.push("");
    else parts[parts.length - 1] += c;
  }
  return parts.map((part) => part.trim()).filter(Boolean);
}

const PAGE = /^(html|body|:root)(?![\w-])((?:\[[^\]]*\]|\([^)]*\)|[^\s>+~[(])*)(\s*>\s*|\s+|$)/i;
const PSEUDO = /::?(?:before|after|first-line|first-letter|hover|focus|focus-within|focus-visible|active|marker)$/i;

/** ".a b" -> "#cms-post .a b"; "body" -> "#cms-post"; "body.dark .a" -> also when the script puts "dark" on the real body. */
export function scopeSelector(selector: string): string {
  let rest = selector, outside = "", inside = "", pseudo = "", join = "", found = false;
  for (let match = PAGE.exec(rest); match; match = PAGE.exec(rest)) {
    const [whole, name, more, gap] = match;
    pseudo = PSEUDO.exec(more)?.[0] ?? "";
    const states = pseudo ? more.slice(0, -pseudo.length) : more;
    outside += `${name}${states} `;
    inside += states;
    join = gap.trim() ? " > " : " ";
    rest = rest.slice(whole.length);
    found = true;
  }
  if (!found) return `${ROOT} ${selector}`;
  const root = inside ? `:is(${outside}${ROOT}, ${ROOT}${inside})` : ROOT;
  return `${root}${pseudo}${rest ? join + rest : ""}`;
}

const GROUPS = /^@(media|supports|container|layer|starting-style)\b/i;

export function scopeCss(css: string): string {
  const imports: string[] = [];
  const write = (text: string, top: boolean): string => rulesOf(text).map(({ prelude, block }) => {
    if (block === null) {
      if (top && /^@import\b/i.test(prelude)) imports.push(`${prelude};`);
      return /^@layer\b/i.test(prelude) ? `${prelude};` : "";
    }
    if (GROUPS.test(prelude)) return `${prelude}{${write(block, false)}}`;
    if (prelude.startsWith("@")) return `${prelude}{${block}}`; // @keyframes, @font-face, @property, ...
    return `${selectorsOf(prelude).map(scopeSelector).join(",")}{${block}}`;
  }).join("\n");
  const rules = write(css, true);
  return [...imports, rules].join("\n").replace(/<\/(style)/gi, "<\\/$1"); // never the end of the <style> element
}

// --- HTML -----------------------------------------------------------------------------------------------------------

const SCRIPT = /(<script\b[\s\S]*?<\/script\s*>)/i;
/** The elements that hide all the text after them when their end tag is missing. */
const RAW = ["script", "style", "textarea", "title", "iframe", "noscript", "template", "select"];

export type PostCode = { html: string; css: string; js: string };

/** The post, ready for the page: its <style>, its HTML in one closed element, its script. */
export function postMarkup(code: PostCode): string {
  let css = "", body = "";
  const html = code.html.split(SCRIPT).map((part, i) => (i % 2 ? part : part
    .replace(/<!doctype[^>]*>/gi, "")
    .replace(/<title\b[\s\S]*?<\/title\s*>/gi, "")
    .replace(/<style\b[^>]*>([\s\S]*?)<\/style\s*>/gi, (_, text: string) => { css += `${text}\n`; return ""; })
    .replace(/<meta\b[^>]*>/gi, "")
    .replace(/<link\b[^>]*>/gi, (tag) => (/rel\s*=\s*["']?(?:stylesheet|preconnect|preload)/i.test(tag) ? tag : ""))
    .replace(/<body\b([^>]*)>/gi, (_, found: string) => { body ||= found; return ""; })
    .replace(/<\/?(?:html|head|body)\b[^>]*>/gi, "")
  )).join("");
  css += code.css;
  const kept = [...body.matchAll(/\s(class|style|data-[\w-]+)\s*=\s*("[^"]*"|'[^']*')/gi)];
  const classes = kept.filter((m) => m[1].toLowerCase() === "class").map((m) => m[2].slice(1, -1)).join(" ");
  const others = kept.filter((m) => m[1].toLowerCase() !== "class").map((m) => ` ${m[1]}=${m[2]}`).join("");
  // Without CSS of its own, the post gets the typography of the template.
  const className = [css.trim() || /<link\b[^>]*stylesheet/i.test(html) ? "" : "bk-prose", classes].filter(Boolean).join(" ").replace(/"/g, "&quot;");
  const count = (pattern: RegExp) => html.match(pattern)?.length ?? 0;
  const missing = count(/<!--/g) > count(/-->/g) ? "-->" : RAW
    .map((name) => `</${name}>`.repeat(Math.max(0, count(new RegExp(`<${name}\\b`, "gi")) - count(new RegExp(`</${name}\\s*>`, "gi"))))).join("");
  // <object> without data shows its content. For the browser it is a border: a </div> too many stops there, and its end closes
  // all the elements that are still open. A <div> cannot do that.
  return (css.trim() ? `<style>${scopeCss(css)}</style>` : "")
    + `<object id="${POST_ID}"${className ? ` class="${className}"` : ""}${others}>${html}${missing}</object>`
    + (code.js.trim() ? `<script>${code.js.replace(/<\/(script)/gi, "<\\/$1").replace(/<!--/g, "<\\!--")}\n</script>` : "");
}
