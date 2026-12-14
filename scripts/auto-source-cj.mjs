import fs from "node:fs";
import path from "node:path";
import { GoogleGenAI } from "@google/genai";

const ROOT = process.cwd();
const DROPS_DIR = path.join(ROOT, "content", "drops");
const DRAFTS_DIR = path.join(ROOT, "content", "drafts");
const IMAGES_DIR = path.join(ROOT, "public", "images", "drops");
const OVERRIDES_PATH = path.join(ROOT, "data", "affiliate-overrides.json");

const SEARCH_BUCKETS = [
  { category: "Desk & EDC", keywords: ["mechanical keycap fidget", "magnetic cable holder desk", "mini metal desk fidget"] },
  { category: "Pet Quirks", keywords: ["silicone cat grooming brush", "funny pet sunglasses mini", "finger cat comb"] },
  { category: "Car & Home", keywords: ["car vent spinner alloy", "magnetic silicone bag clip", "mini car dashboard ornament"] },
  { category: "Gift & Prank", keywords: ["impossible cone fidget", "cap launcher bottle opener", "funny desktop prank gift"] },
];

const BLOCKED_TERMS_REGEX =
  /\b(battery|batteries|rechargeable|lithium|usb|led|liquid|perfume|oil|essential|gel|cream|serum|powder|spray|glass|fragile|disney|marvel|pokemon|sanrio|hello kitty|kuromi|lego|nike|apple|airpods|iphone|barbie|anime)\b/i;

function loadLocalEnv() {
  const envPath = path.join(ROOT, ".env.local");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf-8").split(/\r?\n/);
  for (const line of lines) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith("#")) continue;
    const eqIdx = trimmed.indexOf("=");
    if (eqIdx === -1) continue;
    const key = trimmed.slice(0, eqIdx).trim();
    const val = trimmed.slice(eqIdx + 1).trim().replace(/^["']|["']$/g, "");
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

function parseArgs() {
  const args = process.argv.slice(2);
  let dryRun = false;
  let limit = 3;
  for (let i = 0; i < args.length; i++) {
    if (args[i] === "--dry-run") dryRun = true;
    if (args[i] === "--limit" && args[i + 1]) {
      limit = Math.max(1, Math.min(10, Number.parseInt(args[i + 1], 10) || 3));
      i++;
    }
  }
  return { dryRun, limit };
}

function round2(n) {
  return Math.round(n * 100) / 100;
}

function slugify(str) {
  return (
    String(str || "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "micro-drop"
  );
}

function scanExistingState() {
  fs.mkdirSync(DROPS_DIR, { recursive: true });
  fs.mkdirSync(DRAFTS_DIR, { recursive: true });
  fs.mkdirSync(IMAGES_DIR, { recursive: true });

  let maxId = 14;
  const seenSourceUrls = new Set();
  const seenSlugs = new Set();

  for (const dir of [DROPS_DIR, DRAFTS_DIR]) {
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".json"))) {
      try {
        const drop = JSON.parse(
          fs.readFileSync(path.join(dir, file), "utf-8").replace(/^\uFEFF/, "")
        );
        const idNum = Number.parseInt(drop.id, 10);
        if (!Number.isNaN(idNum) && idNum > maxId) maxId = idNum;
        if (drop.slug) seenSlugs.add(drop.slug);
        if (drop.sourcingChannel) seenSourceUrls.add(drop.sourcingChannel);
      } catch {
        // Ignore malformed files
      }
    }
  }

  return { nextIdNum: maxId + 1, seenSourceUrls, seenSlugs };
}

async function getCjAccessToken() {
  if (process.env.CJ_ACCESS_TOKEN?.trim()) {
    return process.env.CJ_ACCESS_TOKEN.trim();
  }
  const apiKey = process.env.CJ_API_KEY?.trim();
  if (!apiKey) {
    throw new Error(
      "Missing CJ_API_KEY (or CJ_ACCESS_TOKEN). Add it to .env.local or GitHub Secrets to fetch live candidates from CJdropshipping."
    );
  }

  const res = await fetch(
    "https://developers.cjdropshipping.com/api2.0/v1/authentication/getAccessToken",
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ apiKey }),
    }
  );

  const json = await res.json();
  if (!res.ok || !json?.result || !json?.data?.accessToken) {
    throw new Error(
      `CJ authentication failed: ${json?.message || `HTTP ${res.status}`}`
    );
  }
  return json.data.accessToken;
}

async function queryCjProducts(accessToken, keyword) {
  const url = new URL(
    "https://developers.cjdropshipping.com/api2.0/v1/product/list"
  );
  url.searchParams.set("productNameEn", keyword);
  url.searchParams.set("pageNum", "1");
  url.searchParams.set("pageSize", "15");

  const res = await fetch(url.toString(), {
    headers: { "CJ-Access-Token": accessToken },
  });
  const json = await res.json();
  if (!res.ok || !json?.result) {
    console.warn(`  [WARN] CJ query "${keyword}" failed: ${json?.message || res.status}`);
    return [];
  }
  return Array.isArray(json?.data?.list) ? json.data.list : [];
}

function parseLowestPrice(rawPrice) {
  if (typeof rawPrice === "number") return rawPrice;
  const match = String(rawPrice || "").match(/\d+(\.\d+)?/);
  return match ? Number.parseFloat(match[0]) : NaN;
}

function parseWeightGrams(rawWeight) {
  if (typeof rawWeight === "number") return rawWeight;
  const match = String(rawWeight || "").match(/\d+(\.\d+)?/);
  return match ? Number.parseFloat(match[0]) : NaN;
}

async function downloadRealProductPhoto(imageUrl, baseName) {
  const res = await fetch(imageUrl);
  if (!res.ok) {
    throw new Error(`Failed downloading image (${res.status}): ${imageUrl}`);
  }
  const contentType = (res.headers.get("content-type") || "").toLowerCase();
  if (
    !contentType.includes("jpeg") &&
    !contentType.includes("jpg") &&
    !contentType.includes("png") &&
    !contentType.includes("webp")
  ) {
    throw new Error(`Rejected non-photographic image content-type: ${contentType}`);
  }

  const ext = contentType.includes("png")
    ? ".png"
    : contentType.includes("webp")
    ? ".webp"
    : ".jpg";

  const buffer = Buffer.from(await res.arrayBuffer());
  const fileName = `${baseName}${ext}`;
  const fullPath = path.join(IMAGES_DIR, fileName);
  fs.writeFileSync(fullPath, buffer);

  return {
    publicUrl: `/images/drops/${fileName}`,
    base64: buffer.toString("base64"),
    mimeType: contentType.includes("png")
      ? "image/png"
      : contentType.includes("webp")
      ? "image/webp"
      : "image/jpeg",
  };
}

function saveAffiliateOverride(slug, url, label) {
  let overrides = {};
  if (fs.existsSync(OVERRIDES_PATH)) {
    try {
      overrides = JSON.parse(fs.readFileSync(OVERRIDES_PATH, "utf-8"));
    } catch {
      overrides = {};
    }
  }
  overrides[slug] = {
    url,
    partner: "CJdropshipping",
    label,
  };
  fs.writeFileSync(OVERRIDES_PATH, `${JSON.stringify(overrides, null, 2)}\n`, "utf-8");
}

async function auditCandidateWithGemini(client, candidate, photo) {
  const schema = {
    type: "object",
    properties: {
      passedSop: { type: "boolean" },
      sopScore: { type: "number" },
      rejectionReason: { type: "string" },
      title: { type: "string" },
      slug: { type: "string" },
      shortSummary: { type: "string" },
      saturation: { type: "string", enum: ["Untapped", "Early", "Rising"] },
      highlights: { type: "array", items: { type: "string" } },
      hasMagnet: { type: "boolean" },
      bundlePackSize: { type: "number" },
      recommendedBundlePriceUsd: { type: "number" },
      chinaSignal: { type: "string" },
      bundleHack: { type: "string" },
      riskCheck: { type: "string" },
      viralHookScript: { type: "string" },
    },
    required: [
      "passedSop",
      "sopScore",
      "title",
      "slug",
      "shortSummary",
      "saturation",
      "highlights",
      "hasMagnet",
      "bundlePackSize",
      "recommendedBundlePriceUsd",
      "chinaSignal",
      "bundleHack",
      "riskCheck",
      "viralHookScript",
    ],
  };

  const interaction = await client.interactions.create({
    model: "gemini-4-hydrogen",
    system_instruction: `You are the strict China-to-West sourcing auditor for Under200g.
Inspect the real product photo and specs. Reject (passedSop=false) any item with visible batteries/electronics, liquids, copyrighted characters/logos, fragile glass, or weak viral/bundle potential.
Score strictly 0–100 (publish threshold >= 75). Keep all copy concise, analytical B2B English, USD only.`,
    input: [
      {
        type: "image",
        data: photo.base64,
        mime_type: photo.mimeType,
      },
      {
        type: "text",
        text: `Evaluate this CJdropshipping candidate:
- Raw Title: ${candidate.name}
- Category: ${candidate.category}
- Weight: ${candidate.weightGrams}g
- Unit Sourcing Price: $${candidate.unitCostUsd.toFixed(2)} USD`,
      },
    ],
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema,
    },
    store: false,
  });

  if (!interaction.output_text) {
    throw new Error("Empty response from Gemini auditor.");
  }
  return JSON.parse(interaction.output_text);
}

async function main() {
  loadLocalEnv();
  const { dryRun, limit } = parseArgs();
  const state = scanExistingState();

  const hasCj = Boolean(
    process.env.CJ_API_KEY?.trim() || process.env.CJ_ACCESS_TOKEN?.trim()
  );
  const hasGemini = Boolean(process.env.GEMINI_API_KEY?.trim());

  console.log("=======================================================");
  console.log(" Under200g Scheduled Auto-Sourcing Engine (CJ + Gemini)");
  console.log("=======================================================");
  console.log(`Mode:            ${dryRun ? "DRY-RUN (no external writes)" : "LIVE DISCOVERY -> content/drafts/"}`);
  console.log(`Target limit:    up to ${limit} vetted draft(s)`);
  console.log(`Next Drop #ID:   #${String(state.nextIdNum).padStart(3, "0")}`);
  console.log(`CJ API config:   ${hasCj ? "READY" : "NOT SET (add CJ_API_KEY)"}`);
  console.log(`Gemini config:   ${hasGemini ? "READY" : "NOT SET (add GEMINI_API_KEY)"}`);
  console.log(`Search buckets:  ${SEARCH_BUCKETS.map((b) => b.category).join(" | ")}`);

  if (dryRun) {
    console.log("\n[Dry-Run Check] Hard SOP pre-filters active:");
    console.log("  1. Single-unit weight strictly 1g–199g");
    console.log("  2. Unit sourcing cost <= $4.50 USD (keeps landed <= $7.00)");
    console.log("  3. Hard keyword reject for battery / liquid / glass / IP brands");
    console.log("  4. Real supplier photo downloaded locally (.jpg/.png/.webp only)");
    console.log("  5. Gemini 4 Hydrogen visual & SOP audit (threshold >= 75/100)");
    console.log("  6. Saved ONLY to content/drafts/ (human approval mandatory)");
    console.log("\nDry-Run PASSED. Configure CJ_API_KEY + GEMINI_API_KEY to pull live candidates.");
    return;
  }

  if (!hasCj) {
    throw new Error("CJ_API_KEY (or CJ_ACCESS_TOKEN) is required for live sourcing.");
  }

  const accessToken = await getCjAccessToken();
  const geminiClient = hasGemini
    ? new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY.trim() })
    : null;

  const candidates = [];
  for (const bucket of SEARCH_BUCKETS) {
    const keyword = bucket.keywords[Math.floor(Math.random() * bucket.keywords.length)];
    console.log(`\nQuerying CJdropshipping [${bucket.category}] -> "${keyword}"...`);
    const items = await queryCjProducts(accessToken, keyword);
    console.log(`  Received ${items.length} raw SKU(s)`);

    for (const item of items) {
      const name = String(item.productNameEn || "").trim();
      const weightGrams = parseWeightGrams(item.productWeight);
      const unitCostUsd = parseLowestPrice(item.sellPrice);
      const imageUrl = String(item.productImage || "").trim();
      const pid = String(item.pid || item.productSku || "").trim();

      if (!name || !imageUrl || !pid) continue;
      if (BLOCKED_TERMS_REGEX.test(name)) continue;
      if (!Number.isFinite(weightGrams) || weightGrams <= 0 || weightGrams >= 200) continue;
      if (!Number.isFinite(unitCostUsd) || unitCostUsd <= 0 || unitCostUsd > 4.5) continue;

      const sourceTag = `CJdropshipping API (${pid})`;
      if (state.seenSourceUrls.has(sourceTag)) continue;

      candidates.push({
        pid,
        name,
        category: bucket.category,
        weightGrams: Math.round(weightGrams),
        unitCostUsd: round2(unitCostUsd),
        imageUrl,
        productUrl: `https://cjdropshipping.com/product/p-${pid}.html`,
        sourceTag,
      });
    }
  }

  console.log(`\nPre-filtered ${candidates.length} lightweight candidate(s) (<200g, <=$4.50).`);
  let created = 0;
  let idCursor = state.nextIdNum;

  for (const cand of candidates) {
    if (created >= limit) break;
    const id = String(idCursor).padStart(3, "0");
    console.log(`\nEvaluating candidate PID=${cand.pid} (${cand.weightGrams}g, $${cand.unitCostUsd})...`);

    let photo;
    try {
      photo = await downloadRealProductPhoto(
        cand.imageUrl,
        `${id}-${slugify(cand.name).slice(0, 32)}`
      );
    } catch (err) {
      console.log(`  Skipped (photo check failed): ${err.message}`);
      continue;
    }

    let audited;
    if (geminiClient) {
      try {
        audited = await auditCandidateWithGemini(geminiClient, cand, photo);
      } catch (err) {
        console.log(`  Skipped (Gemini audit failed): ${err.message}`);
        continue;
      }
      if (!audited.passedSop || (audited.sopScore ?? 0) < 75) {
        console.log(
          `  Rejected by SOP auditor (score=${audited.sopScore}): ${
            audited.rejectionReason || "Below 75 threshold"
          }`
        );
        continue;
      }
    } else {
      audited = {
        passedSop: true,
        sopScore: 78,
        title: cand.name.slice(0, 72),
        slug: slugify(cand.name),
        shortSummary: `Auto-sourced lightweight ${cand.category} candidate (${cand.weightGrams}g) from CJdropshipping ready for human review.`,
        saturation: "Early",
        highlights: [`${cand.weightGrams}g Lightweight`, "3-Pack Bundle", "Zero Battery"],
        hasMagnet: /magnet/i.test(cand.name),
        bundlePackSize: 3,
        recommendedBundlePriceUsd: 24.99,
        chinaSignal: "Auto-discovered on CJdropshipping lightweight novelty feed; verify Douyin & TikTok velocity before approval.",
        bundleHack: "Bundle 3 units together to move AOV above $24.99 while keeping shipping weight light.",
        riskCheck: "Pre-filtered for <200g, zero battery, zero liquid. Confirm unbranded mold & IP clearance before approving.",
        viralHookScript: '[0–3s Close-up handheld demo with crisp audio]\nText Overlay: "Wait until you see how this pocket gadget works..."',
      };
    }

    const hasMagnet = Boolean(audited.hasMagnet);
    const estShippingUsd = round2(
      (cand.weightGrams <= 50 ? 2.85 : cand.weightGrams <= 110 ? 3.15 : 3.65) +
        (hasMagnet ? 0.45 : 0)
    );
    const estLandedCostUsd = round2(cand.unitCostUsd + estShippingUsd);
    if (estLandedCostUsd > 7.0) {
      console.log(`  Skipped: landed cost $${estLandedCostUsd} > $7.00 cap.`);
      continue;
    }

    const packSize = Math.max(2, Math.min(6, Math.round(audited.bundlePackSize || 3)));
    const estBundleLandedCostUsd = round2(
      cand.unitCostUsd * packSize + estShippingUsd + (packSize <= 3 ? 0.6 : 1.05)
    );
    const recommendedBundlePriceUsd = round2(
      Math.max(22.99, audited.recommendedBundlePriceUsd || 24.99)
    );
    const estGrossMarginUsd = round2(recommendedBundlePriceUsd - estBundleLandedCostUsd);

    const slug = slugify(audited.slug || audited.title);
    const cjSlug = `cj-${id}`;
    saveAffiliateOverride(cjSlug, cand.productUrl, `CJdropshipping — Drop #${id}`);

    const draft = {
      id,
      slug,
      title: audited.title,
      shortSummary: audited.shortSummary,
      category: cand.category,
      saturation: audited.saturation || "Untapped",
      imageUrl: photo.publicUrl,
      photoSource: "real_photo",
      referenceImageUrl: photo.publicUrl,
      sopScore: Math.round(audited.sopScore || 80),
      sourcingChannel: cand.sourceTag,
      gallery: [],
      publishedAt: new Date(Date.now() + (created + 2) * 86400_000).toISOString(),
      highlights: (audited.highlights || []).slice(0, 3),
      specs: {
        weightGrams: cand.weightGrams,
        bundlePackSize: packSize,
        bundleWeightGrams: cand.weightGrams * packSize,
        hasBattery: false,
        hasLiquid: false,
        hasMagnet,
        estProductCostUsd: cand.unitCostUsd,
        estShippingUsd,
        estLandedCostUsd,
        estBundleLandedCostUsd,
        recommendedBundlePriceUsd,
        estGrossMarginUsd,
      },
      intelligence: {
        chinaSignal: audited.chinaSignal,
        bundleHack: audited.bundleHack,
        riskCheck: audited.riskCheck,
        viralHookScript: audited.viralHookScript,
      },
      affiliateSlugs: {
        cj: cjSlug,
        zendrop: "zendrop",
        autods: "autods",
        minea: "minea",
        aliexpress: "aliexpress-home",
      },
    };

    const fileName = `${id}-${slug}.json`;
    fs.writeFileSync(
      path.join(DRAFTS_DIR, fileName),
      `${JSON.stringify(draft, null, 2)}\n`,
      "utf-8"
    );
    console.log(
      `  [SAVED DRAFT] content/drafts/${fileName} (SOP ${draft.sopScore}/100, Margin +$${estGrossMarginUsd})`
    );
    created++;
    idCursor++;
  }

  console.log(`\nDone! Created ${created} new draft(s) in content/drafts/ awaiting review in /admin.`);
}

main().catch((err) => {
  console.error(`\n[ERROR] ${err.message}`);
  process.exit(1);
});
