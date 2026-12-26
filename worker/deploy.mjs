// Deploy the Worker of one static template (ADR-002): its out/ files + worker/src. The GitHub Action
// (.github/workflows/static-templates.yml) runs it; it also works by hand:
//   CMS_URL=https://<cms> CLOUDFLARE_API_TOKEN=… CLOUDFLARE_ACCOUNT_ID=… node worker/deploy.mjs ANIME/TEMPLATE_1
// The template must be built first (npm run build:static in its folder). Worker name: cms-tpl-<folder>, for example
// cms-tpl-anime-template-1. The CMS sends the domains of the websites of this template to this Worker.
import { spawnSync } from "node:child_process";
import { existsSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const folder = process.argv[2];
if (!folder || !existsSync(resolve(folder, "out/index.html"))) {
  console.error("Give the template folder; build it first (npm run build:static). Example: node worker/deploy.mjs ANIME/TEMPLATE_1");
  process.exit(1);
}
if (!process.env.CMS_URL?.startsWith("https://")) {
  console.error("CMS_URL (https://…) is necessary: the Worker asks the CMS for the settings of each domain.");
  process.exit(1);
}
export const workerName = (path) => `cms-tpl-${path.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

const config = {
  name: workerName(folder),
  main: resolve("worker/src/index.ts"),
  compatibility_date: "2026-12-01",
  workers_dev: false, // only the domains of the websites (CMS routes)
  vars: { CMS_URL: process.env.CMS_URL },
  define: { BUILD: JSON.stringify(String(Date.now())) }, // each build has its own saved pages (src/version.ts)
  assets: {
    directory: resolve(folder, "out"),
    binding: "ASSETS",
    html_handling: "auto-trailing-slash",
    not_found_handling: "404-page",
    // Pages through the Worker (settings, SEO); the files of the app (/_next) directly: free and unlimited.
    run_worker_first: ["/*", "!/_next/*"],
  },
};
const file = resolve(folder, "wrangler.generated.json");
writeFileSync(file, JSON.stringify(config, null, 2));
const result = spawnSync("npx", ["--yes", "wrangler@4", "deploy", "--config", file], { stdio: "inherit", shell: process.platform === "win32" });
process.exit(result.status ?? 1);
