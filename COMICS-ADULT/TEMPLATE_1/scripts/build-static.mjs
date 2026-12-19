// ADR-002: the static build (files in out/), on all systems. CMS_URL: the CMS that the browser asks for the settings.
// robots.ts and sitemap.ts are metadata files: Next.js finds them only by their exact names (pageExtensions does not
// apply), and they need the server. The Worker of Cloudflare writes them for each domain, thus the static build
// hides them during the build. They always come back, also when the build fails.
import { spawnSync } from "node:child_process";
import { existsSync, renameSync } from "node:fs";

const SERVER_ONLY = ["src/app/robots.ts", "src/app/sitemap.ts"];
const hidden = [];
try {
  for (const file of SERVER_ONLY) {
    if (existsSync(file)) {
      renameSync(file, `${file}.server-only`);
      hidden.push(file);
    }
  }
  const result = spawnSync("npx", ["next", "build"], {
    stdio: "inherit", shell: process.platform === "win32", env: { ...process.env, STATIC: "1" },
  });
  process.exitCode = result.status ?? 1;
} finally {
  for (const file of hidden) renameSync(`${file}.server-only`, file);
}
