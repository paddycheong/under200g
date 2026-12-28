import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();

const syncRes = spawnSync(
  process.execPath,
  [path.join(ROOT, "scripts", "sync-drops-manifest.mjs")],
  { stdio: "inherit" }
);
if (syncRes.status !== 0) {
  process.exit(syncRes.status ?? 1);
}

const openNextBin = path.join(
  ROOT,
  "node_modules",
  "@opennextjs",
  "cloudflare",
  "dist",
  "cli",
  "index.js"
);

const res = spawnSync(
  process.execPath,
  [openNextBin, "build", ...process.argv.slice(2)],
  {
    stdio: "inherit",
    env: {
      ...process.env,
      UNDER200G_INNER_NEXT_BUILD: "1",
    },
  }
);

process.exit(res.status ?? 1);
