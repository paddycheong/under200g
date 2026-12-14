export const DROP_CATEGORIES = [
  "Desk & EDC",
  "Pet Quirks",
  "Car & Home",
  "Gift & Prank",
] as const;

export type DropCategory = (typeof DROP_CATEGORIES)[number];

export const SATURATION_LEVELS = ["Untapped", "Early", "Rising"] as const;

export type SaturationLevel = (typeof SATURATION_LEVELS)[number];

export type SortOption =
  | "newest"
  | "highest-margin"
  | "lowest-cost"
  | "lightest";

export type PhotoSourceType = "real_photo" | "nano_banana_ref";

export interface DropMediaItem {
  url: string;
  caption?: string;
  type?: "image" | "gif" | "video";
}

export interface DropSpecs {
  weightGrams: number; // Strictly < 200
  bundlePackSize: number;
  bundleWeightGrams: number;
  hasBattery: boolean; // Always false under Under200g baseline
  hasLiquid: boolean; // Always false under Under200g baseline
  hasMagnet: boolean; // Allowed when flagged with amber risk warning
  estProductCostUsd: number;
  estShippingUsd: number;
  estLandedCostUsd: number; // Primarily <= $5, rare hits up to $7
  estBundleLandedCostUsd: number;
  recommendedBundlePriceUsd: number;
  estGrossMarginUsd: number;
}

export interface DropIntelligence {
  chinaSignal: string;
  bundleHack: string;
  riskCheck: string;
  viralHookScript: string;
}

export interface DropAffiliateSlugs {
  cj: string;
  zendrop?: string;
  autods: string;
  minea: string;
  aliexpress?: string;
}

export type Locale = "en" | "es" | "zh";

export interface DropLocalizedContent {
  title?: string;
  shortSummary?: string;
  highlights?: string[];
  intelligence?: Partial<DropIntelligence>;
}

export interface DropProduct {
  id: string; // Zero-padded 3-digit ID, e.g. "014"
  slug: string;
  title: string;
  shortSummary: string;
  category: DropCategory;
  saturation: SaturationLevel;
  imageUrl: string;
  photoSource: PhotoSourceType;
  referenceImageUrl?: string; // Original real photo kept for side-by-side verification in /admin
  sopScore?: number; // Optional 0-100 Under200g SOP scorecard rating
  sourcingChannel?: string; // e.g., "Manual 1688/Douyin" or "CJdropshipping API"
  gallery?: DropMediaItem[];
  publishedAt: string; // ISO date string
  highlights: string[];
  specs: DropSpecs;
  intelligence: DropIntelligence;
  affiliateSlugs: DropAffiliateSlugs;
  translations?: Partial<Record<Exclude<Locale, "en">, DropLocalizedContent>>;
}
