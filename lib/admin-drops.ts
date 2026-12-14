import fs from "node:fs";
import path from "node:path";
import {
  DROP_CATEGORIES,
  SATURATION_LEVELS,
  type DropProduct,
} from "./types";
import { resolveAffiliateTarget } from "@/data/affiliates";

export const DROPS_DIR = path.join(process.cwd(), "content", "drops");
export const DRAFTS_DIR = path.join(process.cwd(), "content", "drafts");
export const PUBLIC_IMAGES_DIR = path.join(
  process.cwd(),
  "public",
  "images",
  "drops"
);

const ALLOWED_PHOTO_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export interface DropValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

export interface AdminDropRecord {
  status: "draft" | "scheduled" | "live";
  fileName: string;
  drop: DropProduct;
  validation: DropValidationResult;
  hasLocalHeroImage: boolean;
  hasLocalReferenceImage: boolean;
}

function ensureDirectories(): void {
  fs.mkdirSync(DROPS_DIR, { recursive: true });
  fs.mkdirSync(DRAFTS_DIR, { recursive: true });
  fs.mkdirSync(PUBLIC_IMAGES_DIR, { recursive: true });
}

export function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60) || "micro-drop";
}

export function localAssetExists(publicUrl?: string): boolean {
  if (!publicUrl || !publicUrl.startsWith("/")) {
    return false;
  }
  const fullPath = path.join(
    process.cwd(),
    "public",
    publicUrl.replace(/^\/+/, "")
  );
  return fs.existsSync(fullPath);
}

export function validateDropRecord(drop: DropProduct): DropValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  if (!/^\d{3,4}$/.test(String(drop.id ?? ""))) {
    errors.push('ID must be a 3–4 digit zero-padded string (e.g. "016").');
  }
  if (!drop.slug || !/^[a-z0-9-]+$/.test(drop.slug)) {
    errors.push("Slug must be lowercase kebab-case.");
  }
  if (!drop.title?.trim()) {
    errors.push("Missing product title.");
  }
  if (!DROP_CATEGORIES.includes(drop.category)) {
    errors.push(`Invalid category "${drop.category}".`);
  }
  if (!SATURATION_LEVELS.includes(drop.saturation)) {
    errors.push(`Invalid saturation "${drop.saturation}".`);
  }

  // Photo authenticity check (real photographic raster formats only — NO .svg!)
  if (!drop.imageUrl) {
    errors.push("Missing product imageUrl.");
  } else {
    const ext = path.extname(drop.imageUrl.split("?")[0]).toLowerCase();
    if (ext === ".svg" || !ALLOWED_PHOTO_EXTS.has(ext)) {
      errors.push(
        `Photo authenticity rule: imageUrl must be .jpg/.jpeg/.png/.webp (got "${drop.imageUrl}").`
      );
    } else if (drop.imageUrl.startsWith("/") && !localAssetExists(drop.imageUrl)) {
      errors.push(
        `Hero photo missing on disk: public${drop.imageUrl}. Upload a real photo before publishing.`
      );
    }
  }

  if (drop.photoSource !== "real_photo" && drop.photoSource !== "nano_banana_ref") {
    errors.push('photoSource must be "real_photo" or "nano_banana_ref".');
  }

  // Under200g Hard Rules
  const s = drop.specs;
  if (!s || typeof s.weightGrams !== "number" || s.weightGrams <= 0 || s.weightGrams >= 200) {
    errors.push(`weightGrams (${s?.weightGrams}) must be > 0 and strictly < 200g.`);
  }
  if (s?.hasBattery !== false) {
    errors.push("RED LINE: hasBattery must be false.");
  }
  if (s?.hasLiquid !== false) {
    errors.push("RED LINE: hasLiquid must be false.");
  }

  if (s) {
    const calcLanded = round2(s.estProductCostUsd + s.estShippingUsd);
    if (Math.abs(calcLanded - s.estLandedCostUsd) > 0.02) {
      errors.push(
        `Landed cost mismatch: ${s.estProductCostUsd} + ${s.estShippingUsd} = ${calcLanded} != ${s.estLandedCostUsd}.`
      );
    }
    if (s.estLandedCostUsd > 7.0) {
      errors.push(`estLandedCostUsd ($${s.estLandedCostUsd}) exceeds the $7.00 hard ceiling.`);
    } else if (s.estLandedCostUsd > 5.0) {
      warnings.push(
        `Landed cost $${s.estLandedCostUsd.toFixed(2)} is in the $5–$7 high-margin exception band.`
      );
    }

    const calcMargin = round2(s.recommendedBundlePriceUsd - s.estBundleLandedCostUsd);
    if (Math.abs(calcMargin - s.estGrossMarginUsd) > 0.02) {
      errors.push(
        `Margin mismatch: ${s.recommendedBundlePriceUsd} - ${s.estBundleLandedCostUsd} = ${calcMargin} != ${s.estGrossMarginUsd}.`
      );
    }
    if (s.estGrossMarginUsd < 14) {
      warnings.push(`Gross margin ($${s.estGrossMarginUsd.toFixed(2)}) is below the $15+ target.`);
    }
  }

  const prose = JSON.stringify(drop.intelligence ?? {});
  if (/[¥￥]|RMB|CNY/i.test(prose)) {
    errors.push("Public teardown copy must stay USD-only (found RMB/CNY symbol).");
  }

  // Affiliate slugs
  const slugs = drop.affiliateSlugs;
  if (!slugs?.cj || !slugs?.autods || !slugs?.minea) {
    errors.push("Missing required affiliate slugs (cj, autods, minea).");
  } else {
    for (const [k, slugVal] of Object.entries(slugs)) {
      if (slugVal && !resolveAffiliateTarget(slugVal)) {
        errors.push(`Affiliate slug "${slugVal}" (${k}) is not registered.`);
      }
    }
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
  };
}

function readFolderDrops(
  dir: string,
  bucket: "draft" | "published"
): AdminDropRecord[] {
  ensureDirectories();
  const files = fs
    .readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort();

  const now = Date.now();
  const records: AdminDropRecord[] = [];

  for (const fileName of files) {
    try {
      const raw = fs
        .readFileSync(/* turbopackIgnore: true */ path.join(/* turbopackIgnore: true */ dir, fileName), "utf-8")
        .replace(/^\uFEFF/, "");
      const drop = JSON.parse(raw) as DropProduct;
      const pubTime = new Date(drop.publishedAt).getTime();
      const status: AdminDropRecord["status"] =
        bucket === "draft"
          ? "draft"
          : !Number.isNaN(pubTime) && pubTime > now
          ? "scheduled"
          : "live";

      records.push({
        status,
        fileName,
        drop,
        validation: validateDropRecord(drop),
        hasLocalHeroImage: localAssetExists(drop.imageUrl),
        hasLocalReferenceImage: localAssetExists(drop.referenceImageUrl),
      });
    } catch (err) {
      console.error(`[Admin] Failed parsing ${fileName}:`, err);
    }
  }

  return records.sort((a, b) => Number(b.drop.id) - Number(a.drop.id));
}

export function getAdminDropsOverview(): {
  live: AdminDropRecord[];
  scheduled: AdminDropRecord[];
  drafts: AdminDropRecord[];
  nextId: string;
  nextScheduleSlot: string;
} {
  const published = readFolderDrops(DROPS_DIR, "published");
  const drafts = readFolderDrops(DRAFTS_DIR, "draft");

  const live = published.filter((r) => r.status === "live");
  const scheduled = published.filter((r) => r.status === "scheduled");

  const allIds = [...published, ...drafts]
    .map((r) => Number.parseInt(r.drop.id, 10))
    .filter((n) => !Number.isNaN(n));
  const maxId = allIds.length > 0 ? Math.max(...allIds) : 14;
  const nextId = String(maxId + 1).padStart(3, "0");

  return {
    live,
    scheduled,
    drafts,
    nextId,
    nextScheduleSlot: computeNextScheduleSlot(published),
  };
}

/**
 * Picks the next open Monday / Wednesday / Friday at 14:00 UTC
 * after the latest scheduled or live drop, enabling effortless batch scheduling.
 */
export function computeNextScheduleSlot(
  existingPublished: AdminDropRecord[]
): string {
  const occupiedDays = new Set(
    existingPublished.map((r) => r.drop.publishedAt.slice(0, 10))
  );

  const cursor = new Date();
  cursor.setUTCHours(14, 0, 0, 0);
  if (cursor.getTime() <= Date.now()) {
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  for (let i = 0; i < 60; i++) {
    const dayOfWeek = cursor.getUTCDay(); // 1=Mon, 3=Wed, 5=Fri
    const isoDay = cursor.toISOString().slice(0, 10);
    if ((dayOfWeek === 1 || dayOfWeek === 3 || dayOfWeek === 5) && !occupiedDays.has(isoDay)) {
      return cursor.toISOString();
    }
    cursor.setUTCDate(cursor.getUTCDate() + 1);
  }

  return cursor.toISOString();
}

export function findDropFileById(
  id: string
): { bucket: "draft" | "published"; filePath: string; fileName: string; drop: DropProduct } | null {
  ensureDirectories();
  const normalizedTarget = Number.parseInt(id.replace(/^#/, ""), 10);

  for (const [bucket, dir] of [
    ["draft", DRAFTS_DIR],
    ["published", DROPS_DIR],
  ] as const) {
    const files = fs
      .readdirSync(/* turbopackIgnore: true */ dir)
      .filter((f) => f.endsWith(".json"));
    for (const fileName of files) {
      const filePath = path.join(/* turbopackIgnore: true */ dir, fileName);
      const drop = JSON.parse(
        fs.readFileSync(/* turbopackIgnore: true */ filePath, "utf-8").replace(/^\uFEFF/, "")
      ) as DropProduct;
      if (Number.parseInt(drop.id, 10) === normalizedTarget) {
        return { bucket, filePath, fileName, drop };
      }
    }
  }
  return null;
}

export function saveDraftDrop(drop: DropProduct): { fileName: string; filePath: string } {
  ensureDirectories();
  const fileName = `${drop.id}-${drop.slug}.json`;
  const filePath = path.join(DRAFTS_DIR, fileName);
  fs.writeFileSync(filePath, `${JSON.stringify(drop, null, 2)}\n`, "utf-8");
  return { fileName, filePath };
}

export function saveImageBufferToPublic(
  buffer: Buffer,
  baseName: string,
  mimeType: string
): string {
  ensureDirectories();
  const ext =
    mimeType.includes("png")
      ? ".png"
      : mimeType.includes("webp")
      ? ".webp"
      : ".jpg";

  const safeBase = baseName.replace(/[^a-z0-9-_]/gi, "-").toLowerCase();
  const fileName = `${safeBase}${ext}`;
  const fullPath = path.join(PUBLIC_IMAGES_DIR, fileName);
  fs.writeFileSync(fullPath, buffer);
  return `/images/drops/${fileName}`;
}

export function approveDraftToLive(
  id: string,
  publishedAtIso?: string
): { drop: DropProduct; validation: DropValidationResult } {
  const found = findDropFileById(id);
  if (!found) {
    throw new Error(`Drop #${id} not found.`);
  }

  const updated: DropProduct = {
    ...found.drop,
    publishedAt: publishedAtIso ?? new Date().toISOString(),
  };

  const validation = validateDropRecord(updated);
  if (!validation.valid) {
    throw new Error(`Cannot publish #${id}: ${validation.errors.join(" ")}`);
  }

  const targetPath = path.join(DROPS_DIR, `${updated.id}-${updated.slug}.json`);
  fs.writeFileSync(targetPath, `${JSON.stringify(updated, null, 2)}\n`, "utf-8");

  if (
    found.filePath !== targetPath &&
    fs.existsSync(/* turbopackIgnore: true */ found.filePath)
  ) {
    fs.unlinkSync(/* turbopackIgnore: true */ found.filePath);
  }

  return { drop: updated, validation };
}

export function unpublishToDraft(id: string): DropProduct {
  const found = findDropFileById(id);
  if (!found) {
    throw new Error(`Drop #${id} not found.`);
  }

  const targetPath = path.join(
    DRAFTS_DIR,
    `${found.drop.id}-${found.drop.slug}.json`
  );
  fs.writeFileSync(
    targetPath,
    `${JSON.stringify(found.drop, null, 2)}\n`,
    "utf-8"
  );

  if (
    found.filePath !== targetPath &&
    fs.existsSync(/* turbopackIgnore: true */ found.filePath)
  ) {
    fs.unlinkSync(/* turbopackIgnore: true */ found.filePath);
  }

  return found.drop;
}

export function rescheduleDrop(id: string, publishedAtIso: string): DropProduct {
  const found = findDropFileById(id);
  if (!found) {
    throw new Error(`Drop #${id} not found.`);
  }
  const date = new Date(publishedAtIso);
  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid publishedAt ISO timestamp.");
  }

  const updated: DropProduct = {
    ...found.drop,
    publishedAt: date.toISOString(),
  };
  fs.writeFileSync(
    found.filePath,
    `${JSON.stringify(updated, null, 2)}\n`,
    "utf-8"
  );
  return updated;
}

export function deleteDraftById(id: string): void {
  const found = findDropFileById(id);
  if (!found) {
    throw new Error(`Drop #${id} not found.`);
  }
  if (found.bucket !== "draft") {
    throw new Error("Unpublish the drop to drafts before deleting it.");
  }
  fs.unlinkSync(found.filePath);
}
