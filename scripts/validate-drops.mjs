import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const DROPS_DIR = path.join(ROOT, "content", "drops");
const PUBLIC_DIR = path.join(ROOT, "public");
const AFFILIATES_FILE = path.join(ROOT, "data", "affiliates.ts");
const AFFILIATE_OVERRIDES_FILE = path.join(ROOT, "data", "affiliate-overrides.json");

const ALLOWED_CATEGORIES = new Set([
  "Desk & EDC",
  "Pet Quirks",
  "Car & Home",
  "Gift & Prank",
]);

const ALLOWED_SATURATION = new Set(["Untapped", "Early", "Rising"]);
const ALLOWED_PHOTO_SOURCES = new Set(["real_photo", "nano_banana_ref"]);
const ALLOWED_HERO_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const ALLOWED_GALLERY_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif", ".mp4"]);

function loadAffiliateKeys() {
  const source = fs.readFileSync(AFFILIATES_FILE, "utf-8");
  const keys = new Set();
  const keyRegex = /^\s*(?:"([a-z0-9-]+)"|([a-z0-9-]+))\s*:\s*\{/gm;
  let match;
  while ((match = keyRegex.exec(source)) !== null) {
    keys.add(match[1] || match[2]);
  }
  if (fs.existsSync(AFFILIATE_OVERRIDES_FILE)) {
    try {
      const overrides = JSON.parse(fs.readFileSync(AFFILIATE_OVERRIDES_FILE, "utf-8"));
      for (const k of Object.keys(overrides)) {
        keys.add(k);
      }
    } catch {
      // Ignore malformed overrides; runtime check will catch it
    }
  }
  return keys;
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function main() {
  if (!fs.existsSync(DROPS_DIR)) {
    console.error("ERROR: content/drops directory does not exist.");
    process.exit(1);
  }

  const files = fs
    .readdirSync(DROPS_DIR)
    .filter((f) => f.endsWith(".json"))
    .sort();

  if (files.length === 0) {
    console.error("ERROR: No drop JSON files found in content/drops.");
    process.exit(1);
  }

  const affiliateKeys = loadAffiliateKeys();
  const seenIds = new Set();
  const seenSlugs = new Set();
  const errors = [];
  const warnings = [];
  const now = new Date();
  let liveCount = 0;
  let scheduledCount = 0;

  for (const file of files) {
    const filePath = path.join(DROPS_DIR, file);
    let drop;
    try {
      drop = JSON.parse(fs.readFileSync(filePath, "utf-8").replace(/^\uFEFF/, ""));
    } catch (err) {
      errors.push(`${file}: Invalid JSON (${err.message})`);
      continue;
    }

    const prefix = `${file} (#${drop.id ?? "?"})`;

    if (!/^\d{3,4}$/.test(String(drop.id ?? ""))) {
      errors.push(`${prefix}: id must be a 3-4 digit zero-padded string (e.g. "014").`);
    } else if (seenIds.has(drop.id)) {
      errors.push(`${prefix}: Duplicate id "${drop.id}".`);
    } else {
      seenIds.add(drop.id);
    }

    if (!drop.slug || !/^[a-z0-9-]+$/.test(drop.slug)) {
      errors.push(`${prefix}: slug must be lowercase kebab-case.`);
    } else if (seenSlugs.has(drop.slug)) {
      errors.push(`${prefix}: Duplicate slug "${drop.slug}".`);
    } else {
      seenSlugs.add(drop.slug);
    }

    if (!ALLOWED_CATEGORIES.has(drop.category)) {
      errors.push(
        `${prefix}: Invalid category "${drop.category}". Allowed: ${[
          ...ALLOWED_CATEGORIES,
        ].join(", ")}`
      );
    }

    if (!ALLOWED_SATURATION.has(drop.saturation)) {
      errors.push(
        `${prefix}: Invalid saturation "${drop.saturation}". Allowed: Untapped, Early, Rising`
      );
    }

    if (!ALLOWED_PHOTO_SOURCES.has(drop.photoSource)) {
      errors.push(
        `${prefix}: Invalid or missing photoSource "${drop.photoSource}". Must be "real_photo" or "nano_banana_ref".`
      );
    }

    // Publish date check
    const pubDate = new Date(drop.publishedAt);
    if (Number.isNaN(pubDate.getTime())) {
      errors.push(`${prefix}: Invalid ISO publishedAt "${drop.publishedAt}".`);
    } else if (pubDate.getTime() > now.getTime()) {
      scheduledCount += 1;
    } else {
      liveCount += 1;
    }

    // Hero image authenticity & existence check (STRICT: real photographic raster formats only, NO .svg!)
    if (!drop.imageUrl || typeof drop.imageUrl !== "string") {
      errors.push(`${prefix}: Missing imageUrl.`);
    } else {
      const ext = path.extname(drop.imageUrl.split("?")[0]).toLowerCase();
      if (ext === ".svg" || !ALLOWED_HERO_IMAGE_EXTS.has(ext)) {
        errors.push(
          `${prefix}: PHOTO AUTHENTICITY RULE — imageUrl must be a real photographic raster file (.jpg/.jpeg/.png/.webp), never an SVG/illustration (got "${drop.imageUrl}").`
        );
      }
      if (drop.imageUrl.startsWith("/")) {
        const localImgPath = path.join(PUBLIC_DIR, drop.imageUrl.replace(/^\/+/, ""));
        if (!fs.existsSync(localImgPath)) {
          errors.push(
            `${prefix}: Local image not found at public/${drop.imageUrl.replace(/^\/+/, "")}`
          );
        }
      }
    }

    // Optional gallery authenticity check
    if (Array.isArray(drop.gallery)) {
      for (const [idx, item] of drop.gallery.entries()) {
        if (!item?.url) {
          errors.push(`${prefix}: gallery[${idx}] is missing url.`);
          continue;
        }
        const ext = path.extname(item.url.split("?")[0]).toLowerCase();
        if (ext === ".svg" || !ALLOWED_GALLERY_EXTS.has(ext)) {
          errors.push(
            `${prefix}: gallery[${idx}] must be a real photo/GIF/video (.jpg/.png/.webp/.gif/.mp4), never SVG (got "${item.url}").`
          );
        }
        if (item.url.startsWith("/")) {
          const localPath = path.join(PUBLIC_DIR, item.url.replace(/^\/+/, ""));
          if (!fs.existsSync(localPath)) {
            errors.push(`${prefix}: gallery[${idx}] file missing at public/${item.url.replace(/^\/+/, "")}`);
          }
        }
      }
    }

    // Under200g Hard Rules
    const s = drop.specs || {};
    if (typeof s.weightGrams !== "number" || s.weightGrams <= 0 || s.weightGrams >= 200) {
      errors.push(`${prefix}: weightGrams (${s.weightGrams}) must be > 0 and strictly < 200.`);
    }

    if (s.hasBattery !== false) {
      errors.push(`${prefix}: RED LINE — hasBattery must be false.`);
    }

    if (s.hasLiquid !== false) {
      errors.push(`${prefix}: RED LINE — hasLiquid must be false.`);
    }

    if (typeof s.hasMagnet !== "boolean") {
      errors.push(`${prefix}: hasMagnet must be a boolean.`);
    }

    // Cost & Margin arithmetic checks
    const calcLanded = round2(Number(s.estProductCostUsd) + Number(s.estShippingUsd));
    if (Math.abs(calcLanded - Number(s.estLandedCostUsd)) > 0.02) {
      errors.push(
        `${prefix}: estProductCostUsd (${s.estProductCostUsd}) + estShippingUsd (${s.estShippingUsd}) = ${calcLanded}, does not match estLandedCostUsd (${s.estLandedCostUsd}).`
      );
    }

    if (s.estLandedCostUsd > 7.0) {
      errors.push(
        `${prefix}: estLandedCostUsd ($${s.estLandedCostUsd}) exceeds the $7.00 hard ceiling.`
      );
    } else if (s.estLandedCostUsd > 5.0) {
      warnings.push(
        `${prefix}: estLandedCostUsd is $${s.estLandedCostUsd.toFixed(2)} (above $5 target, within $7 high-margin exception).`
      );
    }

    const calcMargin = round2(
      Number(s.recommendedBundlePriceUsd) - Number(s.estBundleLandedCostUsd)
    );
    if (Math.abs(calcMargin - Number(s.estGrossMarginUsd)) > 0.02) {
      errors.push(
        `${prefix}: recommendedBundlePriceUsd (${s.recommendedBundlePriceUsd}) - estBundleLandedCostUsd (${s.estBundleLandedCostUsd}) = ${calcMargin}, does not match estGrossMarginUsd (${s.estGrossMarginUsd}).`
      );
    }

    if (s.estGrossMarginUsd < 12) {
      warnings.push(
        `${prefix}: Low estGrossMarginUsd ($${s.estGrossMarginUsd}). Target is $15+.`
      );
    }

    // USD-only guard (no RMB symbols accidentally exposed)
    const prose = JSON.stringify(drop.intelligence || {});
    if (/[¥￥]|RMB|CNY/i.test(prose)) {
      errors.push(
        `${prefix}: Intelligence copy contains RMB/CNY pricing; keep all public copy USD-only.`
      );
    }

    // Affiliate slugs check
    const slugs = drop.affiliateSlugs || {};
    for (const reqKey of ["cj", "autods", "minea"]) {
      if (!slugs[reqKey]) {
        errors.push(`${prefix}: Missing required affiliateSlugs.${reqKey}.`);
      }
    }
    for (const [partnerKey, slugVal] of Object.entries(slugs)) {
      if (slugVal && !affiliateKeys.has(slugVal)) {
        errors.push(
          `${prefix}: affiliateSlugs.${partnerKey} ("${slugVal}") is not registered in data/affiliates.ts.`
        );
      }
    }
  }

  console.log(`\nUnder200g Drop Validator — checked ${files.length} drop file(s)`);
  console.log(`  Live drops:      ${liveCount}`);
  console.log(`  Scheduled drops: ${scheduledCount}`);

  if (warnings.length > 0) {
    console.log(`\nWarnings (${warnings.length}):`);
    for (const w of warnings) {
      console.log(`  [WARN] ${w}`);
    }
  }

  if (errors.length > 0) {
    console.error(`\nValidation FAILED with ${errors.length} error(s):`);
    for (const e of errors) {
      console.error(`  [FAIL] ${e}`);
    }
    process.exit(1);
  }

  console.log("\nAll Under200g rules, photo authenticity checks, math checks, and affiliate slugs PASSED!\n");
}

main();
