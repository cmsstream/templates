// The PNG icons of the logo library, for the templates that people can install as an app (home screens do not take
// SVG). Run it by hand when the library has a new logo, then commit the files:
//   LOGO_LIBRARY_URL=https://<the bucket> node worker/app-icons.mjs ANIME/TEMPLATE_3 anime
// For each logo, in <template>/public/app-icons/:
//   <logo>-192.png, <logo>-512.png   the logo as it is (transparent around it)
//   <logo>-full-512.png              Android cuts its own shape: a full square, the logo in the safe middle (80%)
//   <logo>-full-180.png              the iPhone: a full square (it shows transparent parts in black)
import { mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { basename, join, resolve } from "node:path";

const [folder, category] = process.argv.slice(2);
const base = process.env.LOGO_LIBRARY_URL?.replace(/\/+$/, "");
if (!folder || !category || !base) {
  console.error("Example: LOGO_LIBRARY_URL=https://… node worker/app-icons.mjs ANIME/TEMPLATE_3 anime");
  process.exit(1);
}
const sharp = createRequire(resolve(folder, "package.json"))("sharp"); // installed with Next.js
const target = join(folder, "public/app-icons");
mkdirSync(target, { recursive: true });

const DARK = "#17171d"; // behind the round logos and the shields
/** The logo on a full square. A logo that is a square with round corners gives its own color to the whole square. */
function full(svg, scale) {
  const square = svg.match(/<rect width="128" height="128" rx="\d+" fill="([^"]+)"\/>/);
  const inside = svg.replace(/^[\s\S]*?<svg[^>]*>/, "").replace(/<\/svg>\s*$/, "").replace(square?.[0] ?? "", "");
  const move = 64 * (1 - scale);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 128 128"><rect width="128" height="128" fill="${square?.[1] ?? DARK}"/>`
    + `<g transform="translate(${move} ${move}) scale(${scale})">${inside}</g></svg>`;
}
const draw = (svg, size, name) => sharp(Buffer.from(svg), { density: (72 * size) / 128 }).resize(size, size).png({ compressionLevel: 9 })
  .toFile(join(target, name));

const library = await (await fetch(`${base}/index.json`)).json();
for (const { file } of library.categories[category]) {
  const svg = await (await fetch(`${base}/${file}`)).text();
  const name = basename(file, ".svg");
  await Promise.all([
    draw(svg, 192, `${name}-192.png`), draw(svg, 512, `${name}-512.png`),
    draw(full(svg, 0.8), 512, `${name}-full-512.png`), draw(full(svg, 0.88), 180, `${name}-full-180.png`),
  ]);
  console.log(name);
}
