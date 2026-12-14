import fs from "node:fs";
import path from "node:path";
import type { DropProduct } from "./types";
import { BUNDLED_DROPS } from "./drops-manifest";

const DROPS_DIR = path.join(process.cwd(), "content", "drops");

function shouldShowScheduled(): boolean {
  return process.env.SHOW_SCHEDULED_DROPS === "true";
}

function isDropLive(drop: DropProduct, now: Date): boolean {
  if (shouldShowScheduled()) {
    return true;
  }
  const publishDate = new Date(drop.publishedAt);
  if (Number.isNaN(publishDate.getTime())) {
    return false;
  }
  return publishDate.getTime() <= now.getTime();
}

function loadRawDrops(): DropProduct[] {
  try {
    if (fs.existsSync(DROPS_DIR)) {
      const files = fs
        .readdirSync(DROPS_DIR)
        .filter((file) => file.endsWith(".json"))
        .sort();

      if (files.length > 0) {
        return files.map((file) => {
          const raw = fs
            .readFileSync(path.join(DROPS_DIR, file), "utf-8")
            .replace(/^\uFEFF/, "");
          return JSON.parse(raw) as DropProduct;
        });
      }
    }
  } catch {
    // Fall back to statically bundled manifest in Cloudflare Workers / edge runtimes
  }

  return BUNDLED_DROPS;
}

export function getAllDrops(options?: { includeScheduled?: boolean }): DropProduct[] {
  const now = new Date();
  const rawDrops = loadRawDrops();

  const drops = rawDrops.filter(
    (parsed) => options?.includeScheduled || isDropLive(parsed, now)
  );

  return drops.sort((a, b) => {
    const dateDiff =
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime();
    if (dateDiff !== 0) {
      return dateDiff;
    }
    return Number(b.id) - Number(a.id);
  });
}

export function getDropBySlug(slug: string): DropProduct | null {
  const normalized = slug.trim().toLowerCase();
  const drops = getAllDrops();
  return drops.find((drop) => drop.slug.toLowerCase() === normalized) ?? null;
}

export function getDropById(rawId: string): DropProduct | null {
  const cleaned = rawId.trim().replace(/^#/, "");
  if (!/^\d{1,4}$/.test(cleaned)) {
    return null;
  }
  const numericTarget = Number.parseInt(cleaned, 10);
  const drops = getAllDrops();
  return (
    drops.find((drop) => Number.parseInt(drop.id, 10) === numericTarget) ?? null
  );
}

export function getScheduledDropsCount(): number {
  const all = getAllDrops({ includeScheduled: true });
  const live = getAllDrops({ includeScheduled: false });
  return Math.max(0, all.length - live.length);
}

export function formatUsd(value: number): string {
  return `$${value.toFixed(2)}`;
}

export function formatPublishDate(isoDate: string): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) {
    return isoDate;
  }
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
