import fs from "node:fs";
import path from "node:path";
import { spawnSync } from "node:child_process";

const ROOT = process.cwd();
const APP_DIR = path.join(ROOT, "app");
const OUT_DIR = path.join(ROOT, "out");
const STASH_DIR = path.join(ROOT, ".pages-excluded-routes");
const DROPS_DIR = path.join(ROOT, "content", "drops");
const AFFILIATES_TS_PATH = path.join(ROOT, "data", "affiliates.ts");
const AFFILIATE_OVERRIDES_PATH = path.join(
  ROOT,
  "data",
  "affiliate-overrides.json"
);

// Server-only / dynamic routes excluded during static `output: "export"` build.
// `/go/*` and `/[dropId]` are regenerated below as instant static HTML redirect pages!
const EXCLUDED_ROUTES = ["admin", "api", "go", "[dropId]"];

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildRedirectHtml(targetUrl, title, description, socialMeta = null) {
  const safeUrl = escapeHtml(targetUrl);
  const safeJsonUrl = JSON.stringify(targetUrl);
  const safeTitle = escapeHtml(title);
  const safeDesc = escapeHtml(description);
  const canonicalUrl = escapeHtml(socialMeta?.canonicalUrl || targetUrl);

  const socialTags = socialMeta
    ? `
  <meta name="description" content="${escapeHtml(socialMeta.description)}" />
  <meta property="og:type" content="article" />
  <meta property="og:site_name" content="Under200g" />
  <meta property="og:title" content="${safeTitle}" />
  <meta property="og:description" content="${escapeHtml(socialMeta.description)}" />
  <meta property="og:url" content="${canonicalUrl}" />
  <meta property="og:image" content="${escapeHtml(socialMeta.imageUrl)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${safeTitle}" />
  <meta name="twitter:description" content="${escapeHtml(socialMeta.description)}" />
  <meta name="twitter:image" content="${escapeHtml(socialMeta.imageUrl)}" />`
    : "";

  const robotsContent = socialMeta ? "noindex, follow" : "noindex, nofollow";

  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <meta name="robots" content="${robotsContent}" />
  <title>${safeTitle}</title>${socialTags}
  <meta http-equiv="refresh" content="0;url=${safeUrl}" />
  <link rel="canonical" href="${canonicalUrl}" />
  <style>
    body { margin: 0; font-family: system-ui, -apple-system, sans-serif; background: #f6f3ec; color: #121417; display: grid; place-items: center; min-height: 100vh; padding: 24px; }
    .card { max-width: 440px; width: 100%; background: #fffdf9; border: 1px solid #d9d2c4; border-radius: 16px; padding: 24px; text-align: center; }
    a { display: inline-block; margin-top: 14px; background: #c93b14; color: #fff; text-decoration: none; font-weight: 600; font-size: 14px; padding: 10px 18px; border-radius: 10px; }
    p { font-size: 13px; color: #3f444e; line-height: 1.5; }
  </style>
  <script>window.location.replace(${safeJsonUrl});</script>
</head>
<body>
  <div class="card">
    <p>${safeDesc}</p>
    <a href="${safeUrl}" rel="sponsored noopener noreferrer">Continue →</a>
  </div>
</body>
</html>
`;
}

function parseDefaultAffiliateMap() {
  const src = fs.readFileSync(AFFILIATES_TS_PATH, "utf-8");
  const map = {};
  const blockRegex =
    /(?:"([a-z0-9-]+)"|([a-z0-9-]+))\s*:\s*\{\s*url:\s*"([^"]+)"\s*,\s*partner:\s*"([^"]+)"\s*,\s*label:\s*"([^"]+)"/gm;
  let match;
  while ((match = blockRegex.exec(src)) !== null) {
    const slug = match[1] || match[2];
    map[slug] = {
      url: match[3],
      partner: match[4],
      label: match[5],
    };
  }
  return map;
}

function resolveAllAffiliateTargets() {
  const defaults = parseDefaultAffiliateMap();
  const overrides = fs.existsSync(AFFILIATE_OVERRIDES_PATH)
    ? JSON.parse(fs.readFileSync(AFFILIATE_OVERRIDES_PATH, "utf-8"))
    : {};

  const envMap = {
    "cj-home": process.env.AFFILIATE_CJ_URL?.trim(),
    "aliexpress-home": process.env.AFFILIATE_ALIEXPRESS_URL?.trim(),
    shopify: process.env.AFFILIATE_SHOPIFY_URL?.trim(),
    dropship: process.env.AFFILIATE_DROPSHIP_URL?.trim(),
    minea: process.env.AFFILIATE_DROPSHIP_URL?.trim() || process.env.AFFILIATE_MINEA_URL?.trim(),
    autods: process.env.AFFILIATE_AUTODS_URL?.trim(),
    zendrop: process.env.AFFILIATE_ZENDROP_URL?.trim(),
  };

  const personalCjPortal = overrides["cj-home"]?.url || envMap["cj-home"];
  const personalAePortal =
    overrides["aliexpress-home"]?.url || envMap["aliexpress-home"];

  const allSlugs = new Set([
    ...Object.keys(defaults),
    ...Object.keys(overrides),
  ]);

  const resolved = {};
  for (const slug of allSlugs) {
    if (overrides[slug]?.url) {
      resolved[slug] = overrides[slug];
    } else if (envMap[slug] && /^https?:\/\//i.test(envMap[slug])) {
      resolved[slug] = {
        ...(defaults[slug] ?? { partner: "Partner", label: slug }),
        url: envMap[slug],
      };
    } else if (slug.startsWith("cj-") && personalCjPortal) {
      resolved[slug] = {
        url: personalCjPortal,
        partner: "CJdropshipping",
        label: defaults[slug]?.label ?? `CJdropshipping — ${slug}`,
      };
    } else if (slug.startsWith("ae-") && personalAePortal) {
      resolved[slug] = {
        url: personalAePortal,
        partner: "AliExpress",
        label: defaults[slug]?.label ?? `AliExpress — ${slug}`,
      };
    } else if (defaults[slug]) {
      resolved[slug] = defaults[slug];
    }
  }

  return resolved;
}

function generateStaticRedirectPages() {
  // 1. Affiliate redirects: /go/<slug>/index.html
  const affiliates = resolveAllAffiliateTargets();
  let goCount = 0;
  for (const [slug, target] of Object.entries(affiliates)) {
    const dir = path.join(OUT_DIR, "go", slug);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(
      path.join(dir, "index.html"),
      buildRedirectHtml(
        target.url,
        `Redirecting to ${target.partner} | Under200g`,
        `Redirecting you to ${target.label}...`
      ),
      "utf-8"
    );
    goCount += 1;
  }

  // 2. Drop short links: /014/index.html & /14/index.html -> /drops/<slug>/
  let shortCount = 0;
  if (fs.existsSync(DROPS_DIR)) {
    const now = Date.now();
    const files = fs
      .readdirSync(DROPS_DIR)
      .filter((f) => f.endsWith(".json"))
      .sort();

    for (const file of files) {
      const drop = JSON.parse(
        fs.readFileSync(path.join(DROPS_DIR, file), "utf-8").replace(/^\uFEFF/, "")
      );
      const pubTime = new Date(drop.publishedAt).getTime();
      if (
        process.env.SHOW_SCHEDULED_DROPS !== "true" &&
        !Number.isNaN(pubTime) &&
        pubTime > now
      ) {
        continue;
      }

      const siteUrl = (
        process.env.NEXT_PUBLIC_SITE_URL || "https://under200g.dpdns.org"
      ).replace(/\/+$/, "");
      const targetPath = `/drops/${drop.slug}/`;
      const socialMeta = {
        canonicalUrl: `${siteUrl}${targetPath}`,
        imageUrl: `${siteUrl}${drop.imageUrl}`,
        description: `${drop.specs.weightGrams}g · Est. Landed $${Number(
          drop.specs.estLandedCostUsd
        ).toFixed(2)} · Est. Bundle Margin +$${Number(
          drop.specs.estGrossMarginUsd
        ).toFixed(2)}. ${drop.shortSummary}`,
      };
      const aliases = new Set([
        drop.id,
        String(Number.parseInt(drop.id, 10)),
      ]);

      for (const alias of aliases) {
        const dir = path.join(OUT_DIR, alias);
        fs.mkdirSync(dir, { recursive: true });
        fs.writeFileSync(
          path.join(dir, "index.html"),
          buildRedirectHtml(
            targetPath,
            `Drop #${drop.id}: ${drop.title} | Under200g`,
            `Opening Drop #${drop.id}: ${drop.title}...`,
            socialMeta
          ),
          "utf-8"
        );
        shortCount += 1;
      }
    }
  }

  // 3. GitHub Pages `.nojekyll` (critical so `_next/` assets are served!) & CNAME
  fs.writeFileSync(path.join(OUT_DIR, ".nojekyll"), "", "utf-8");
  const cnameSrc = path.join(ROOT, "public", "CNAME");
  if (fs.existsSync(cnameSrc)) {
    fs.copyFileSync(cnameSrc, path.join(OUT_DIR, "CNAME"));
  }

  console.log(
    `[build-github-pages] Generated ${goCount} /go/* affiliate redirect(s), ${shortCount} drop short-link(s), .nojekyll, and CNAME in out/.`
  );
}

function stashServerRoutes() {
  if (fs.existsSync(STASH_DIR)) {
    throw new Error(
      `Found existing ${STASH_DIR}. Please inspect/restore it before building.`
    );
  }
  fs.mkdirSync(STASH_DIR, { recursive: true });
  const moved = [];
  for (const name of EXCLUDED_ROUTES) {
    const src = path.join(APP_DIR, name);
    const dst = path.join(STASH_DIR, name);
    if (fs.existsSync(src)) {
      fs.renameSync(src, dst);
      moved.push(name);
    }
  }
  return moved;
}

function restoreServerRoutes(moved) {
  for (const name of moved) {
    const src = path.join(STASH_DIR, name);
    const dst = path.join(APP_DIR, name);
    if (fs.existsSync(src)) {
      fs.renameSync(src, dst);
    }
  }
  if (fs.existsSync(STASH_DIR)) {
    fs.rmSync(STASH_DIR, { recursive: true, force: true });
  }
}

function main() {
  // Sync drops manifest first
  const syncRes = spawnSync(
    process.execPath,
    [path.join(ROOT, "scripts", "sync-drops-manifest.mjs")],
    { stdio: "inherit" }
  );
  if (syncRes.status !== 0) {
    process.exit(syncRes.status ?? 1);
  }

  // Clean previous .next types/cache so excluded routes don't linger in .next/types
  const nextTypesDir = path.join(ROOT, ".next", "types");
  if (fs.existsSync(nextTypesDir)) {
    fs.rmSync(nextTypesDir, { recursive: true, force: true });
  }

  const moved = stashServerRoutes();
  let buildExit = 1;

  try {
    const nextBin = path.join(
      ROOT,
      "node_modules",
      "next",
      "dist",
      "bin",
      "next"
    );
    const res = spawnSync(process.execPath, [nextBin, "build"], {
      stdio: "inherit",
      env: {
        ...process.env,
        GITHUB_PAGES: "true",
        NEXT_PUBLIC_SITE_URL:
          process.env.NEXT_PUBLIC_SITE_URL || "https://under200g.dpdns.org",
      },
    });
    buildExit = res.status ?? 1;
  } finally {
    restoreServerRoutes(moved);
  }

  if (buildExit !== 0) {
    process.exit(buildExit);
  }

  generateStaticRedirectPages();
  console.log("[build-github-pages] Static GitHub Pages export ready in ./out");
}

main();
