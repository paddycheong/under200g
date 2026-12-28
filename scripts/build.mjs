import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const isWorkersCi = process.env.WORKERS_CI === "1";
const isInnerNextBuild = process.env.UNDER200G_INNER_NEXT_BUILD === "1";

// On Cloudflare Workers Builds, default `npm run build` + `npx wrangler deploy`
// requires `.open-next/` artifacts produced by `opennextjs-cloudflare build`.
if (isWorkersCi && !isInnerNextBuild) {
  console.log(
    "[build] Cloudflare Workers CI detected -> running OpenNext Cloudflare build..."
  );
  const cfRes = spawnSync(
    process.execPath,
    [path.join(ROOT, "scripts", "build-cf.mjs")],
    { stdio: "inherit" }
  );
  process.exit(cfRes.status ?? 1);
}

const nextBin = path.join(ROOT, "node_modules", "next", "dist", "bin", "next");
const nextRes = spawnSync(
  process.execPath,
  [nextBin, "build", ...process.argv.slice(2)],
  { stdio: "inherit" }
);
process.exit(nextRes.status ?? 1);
