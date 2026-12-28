import fs from "node:fs";
import path from "node:path";
import bundledAffiliateOverrides from "./affiliate-overrides.json";

export type AffiliatePartner =
  | "CJdropshipping"
  | "Zendrop"
  | "AutoDS"
  | "Dropship.io"
  | "Minea"
  | "Shopify"
  | "AliExpress";

export type AffiliateMatchType =
  | "direct_affiliate"
  | "similar_affiliate"
  | "sourcing_portal"
  | "search_fallback";

export interface AffiliateTarget {
  url: string;
  partner: AffiliatePartner;
  label: string;
  matchType?: AffiliateMatchType;
}

const OVERRIDES_PATH = path.join(
  process.cwd(),
  "data",
  "affiliate-overrides.json"
);

export const GLOBAL_AFFILIATE_KEYS = [
  "cj-home",
  "aliexpress-home",
  "dropship",
  "autods",
  "zendrop",
  "shopify",
] as const;

export type GlobalAffiliateKey = (typeof GLOBAL_AFFILIATE_KEYS)[number];

const GLOBAL_ENV_MAP: Record<GlobalAffiliateKey, string> = {
  "cj-home": "AFFILIATE_CJ_URL",
  "aliexpress-home": "AFFILIATE_ALIEXPRESS_URL",
  dropship: "AFFILIATE_DROPSHIP_URL",
  autods: "AFFILIATE_AUTODS_URL",
  zendrop: "AFFILIATE_ZENDROP_URL",
  shopify: "AFFILIATE_SHOPIFY_URL",
};

/**
 * Centralized affiliate destination registry used by `/go/[slug]`.
 *
 * Resolution priority:
 * 1. `data/affiliate-overrides.json` (saved from `/admin` -> Affiliate Links or drop intake)
 * 2. Environment variables (`AFFILIATE_CJ_URL`, `AFFILIATE_ALIEXPRESS_URL`, etc.)
 * 3. For per-drop `cj-*` / `ae-*` slugs without a product-specific override:
 *    - If you configured a personal global CJ / AliExpress affiliate URL, automatically
 *      route through your personal affiliate link so every click monetizes instead of
 *      hitting a dead un-monetized search page.
 * 4. Built-in default fallbacks below.
 */
export const AFFILIATE_LINKS: Record<string, AffiliateTarget> = {
  // --- Global SaaS & Platform Links ---
  "cj-home": {
    url: "https://cjdropshipping.com/",
    partner: "CJdropshipping",
    label: "CJdropshipping Sourcing Portal",
    matchType: "sourcing_portal",
  },
  "cj-register": {
    url: "https://www.cjdropshipping.com/register.html",
    partner: "CJdropshipping",
    label: "CJdropshipping Free Registration",
    matchType: "sourcing_portal",
  },
  zendrop: {
    url: "https://www.zendrop.com/",
    partner: "Zendrop",
    label: "Zendrop Fast US Fulfillment",
    matchType: "sourcing_portal",
  },
  autods: {
    url: "https://www.autods.com/",
    partner: "AutoDS",
    label: "AutoDS Store Automation",
    matchType: "sourcing_portal",
  },
  dropship: {
    url: "https://www.dropship.io/",
    partner: "Dropship.io",
    label: "Dropship.io Competitor & Ad Radar",
    matchType: "sourcing_portal",
  },
  minea: {
    url: "https://www.dropship.io/",
    partner: "Dropship.io",
    label: "Dropship.io Competitor & Ad Radar",
    matchType: "sourcing_portal",
  },
  shopify: {
    url: "https://www.shopify.com/",
    partner: "Shopify",
    label: "Shopify $1/month Starter Trial",
    matchType: "sourcing_portal",
  },
  "aliexpress-home": {
    url: "https://www.aliexpress.com/",
    partner: "AliExpress",
    label: "AliExpress Sample Sourcing",
    matchType: "sourcing_portal",
  },

  // --- Drop-Specific Sourcing Links (Override with personal affiliate links in /admin) ---
  "cj-014": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #014",
    matchType: "sourcing_portal",
  },
  "ae-014": {
    url: "https://www.aliexpress.com/w/wholesale-mechanical-keycap-fidget-keychain.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #014",
    matchType: "search_fallback",
  },

  "cj-013": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #013",
    matchType: "sourcing_portal",
  },
  "ae-013": {
    url: "https://www.aliexpress.com/w/wholesale-magnetic-desk-cable-holder-aluminum.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #013",
    matchType: "search_fallback",
  },

  "cj-012": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #012",
    matchType: "sourcing_portal",
  },
  "ae-012": {
    url: "https://www.aliexpress.com/w/wholesale-cat-tongue-silicone-grooming-comb.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #012",
    matchType: "search_fallback",
  },

  "cj-011": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #011",
    matchType: "sourcing_portal",
  },
  "ae-011": {
    url: "https://www.aliexpress.com/w/wholesale-impossible+cone+spiral+fidget.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #011",
    matchType: "search_fallback",
  },

  "cj-010": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #010",
    matchType: "sourcing_portal",
  },
  "ae-010": {
    url: "https://www.aliexpress.com/w/wholesale-car-vent-turbine-spinner-alloy.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #010",
    matchType: "search_fallback",
  },

  "cj-009": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #009",
    matchType: "sourcing_portal",
  },
  "ae-009": {
    url: "https://www.aliexpress.com/w/wholesale-cap-launcher-bottle-opener.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #009",
    matchType: "search_fallback",
  },

  "cj-015": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #015",
    matchType: "sourcing_portal",
  },
  "ae-015": {
    url: "https://www.aliexpress.com/w/wholesale-magnetic-silicone-bag-clip.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #015",
    matchType: "search_fallback",
  },

  "cj-016": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #016",
    matchType: "sourcing_portal",
  },
  "ae-016": {
    url: "https://www.aliexpress.com/w/wholesale-annoying-gift-box-screw-prank.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #016",
    matchType: "search_fallback",
  },

  "cj-017": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #017",
    matchType: "sourcing_portal",
  },
  "ae-017": {
    url: "https://www.aliexpress.com/w/wholesale-cat-sunglasses-gold-chain.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #017",
    matchType: "search_fallback",
  },

  "cj-018": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #018",
    matchType: "sourcing_portal",
  },
  "ae-018": {
    url: "https://www.aliexpress.com/w/wholesale-car-dashboard-drift-rotating-mount.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #018",
    matchType: "search_fallback",
  },

  "cj-019": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #019",
    matchType: "sourcing_portal",
  },
  "ae-019": {
    url: "https://www.aliexpress.com/w/wholesale-magnetic-fidget-slider-metal-edc.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #019",
    matchType: "search_fallback",
  },

  "cj-020": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #020",
    matchType: "sourcing_portal",
  },
  "ae-020": {
    url: "https://www.aliexpress.com/w/wholesale-reusable-pet-hair-remover-scraper.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #020",
    matchType: "search_fallback",
  },

  "cj-021": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #021",
    matchType: "sourcing_portal",
  },
  "ae-021": {
    url: "https://www.aliexpress.com/w/wholesale-magnetic-ratchet-fidget-ring-knurled.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #021",
    matchType: "search_fallback",
  },

  "cj-022": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #022",
    matchType: "sourcing_portal",
  },
  "ae-022": {
    url: "https://www.aliexpress.com/w/wholesale-door-hanging-elastic-cat-teaser-toy.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #022",
    matchType: "search_fallback",
  },

  "cj-023": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #023",
    matchType: "sourcing_portal",
  },
  "ae-023": {
    url: "https://www.aliexpress.com/w/wholesale-hidden-magnetic-alloy-parking-number-plate.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #023",
    matchType: "search_fallback",
  },

  "cj-024": {
    url: "https://cjdropshipping.com/sourcing",
    partner: "CJdropshipping",
    label: "CJdropshipping — Drop #024",
    matchType: "sourcing_portal",
  },
  "ae-024": {
    url: "https://www.aliexpress.com/w/wholesale-3d-printed-gear-ball-fidget-sphere.html",
    partner: "AliExpress",
    label: "AliExpress — Drop #024",
    matchType: "search_fallback",
  },
};

function getEnvGlobalUrl(key: GlobalAffiliateKey): string | null {
  const envName = GLOBAL_ENV_MAP[key];
  const raw = process.env[envName]?.trim();
  if (raw && /^https?:\/\//i.test(raw)) {
    return raw;
  }
  return null;
}

export function readAffiliateOverrides(): Record<string, AffiliateTarget> {
  try {
    if (fs.existsSync(OVERRIDES_PATH)) {
      const raw = fs.readFileSync(OVERRIDES_PATH, "utf-8");
      return JSON.parse(raw) as Record<string, AffiliateTarget>;
    }
  } catch {
    // Fall back to statically bundled overrides on Cloudflare Workers
  }
  return (bundledAffiliateOverrides ?? {}) as Record<string, AffiliateTarget>;
}

export function upsertAffiliateOverride(
  slug: string,
  target: AffiliateTarget
): void {
  const existing = readAffiliateOverrides();
  existing[slug] = target;
  fs.mkdirSync(path.dirname(OVERRIDES_PATH), { recursive: true });
  fs.writeFileSync(
    OVERRIDES_PATH,
    `${JSON.stringify(existing, null, 2)}\n`,
    "utf-8"
  );
}

export function removeAffiliateOverride(slug: string): void {
  const existing = readAffiliateOverrides();
  if (!(slug in existing)) return;
  delete existing[slug];
  fs.mkdirSync(path.dirname(OVERRIDES_PATH), { recursive: true });
  fs.writeFileSync(
    OVERRIDES_PATH,
    `${JSON.stringify(existing, null, 2)}\n`,
    "utf-8"
  );
}

export function resolveAffiliateTarget(slug: string): AffiliateTarget | null {
  const overrides = readAffiliateOverrides();

  // 1. Explicit per-slug override in data/affiliate-overrides.json
  if (overrides[slug]) {
    const override = overrides[slug];
    return {
      ...override,
      matchType:
        override.matchType ??
        (slug.startsWith("ae-")
          ? "similar_affiliate"
          : slug.startsWith("cj-")
          ? "direct_affiliate"
          : "sourcing_portal"),
    };
  }

  // 2. Global SaaS / Platform env override
  if (GLOBAL_AFFILIATE_KEYS.includes(slug as GlobalAffiliateKey)) {
    const base = AFFILIATE_LINKS[slug];
    const envUrl = getEnvGlobalUrl(slug as GlobalAffiliateKey);
    if (envUrl && base) {
      return {
        ...base,
        url: envUrl,
        matchType: "sourcing_portal",
      };
    }
    return base ?? null;
  }

  // 3. Per-drop CJ slug without direct product override:
  //    Route to personal CJ affiliate portal if configured (monetizes via CJ Sourcing Request!)
  if (slug.startsWith("cj-")) {
    const personalCjPortal =
      overrides["cj-home"]?.url ?? getEnvGlobalUrl("cj-home");
    if (personalCjPortal) {
      return {
        url: personalCjPortal,
        partner: "CJdropshipping",
        label: AFFILIATE_LINKS[slug]?.label ?? `CJdropshipping — ${slug}`,
        matchType: "sourcing_portal",
      };
    }
  }

  // 4. Per-drop AliExpress slug without direct similar-product override:
  //    Route to personal AliExpress affiliate portal if configured
  if (slug.startsWith("ae-")) {
    const personalAePortal =
      overrides["aliexpress-home"]?.url ?? getEnvGlobalUrl("aliexpress-home");
    if (personalAePortal) {
      return {
        url: personalAePortal,
        partner: "AliExpress",
        label: AFFILIATE_LINKS[slug]?.label ?? `AliExpress — ${slug}`,
        matchType: "sourcing_portal",
      };
    }
  }

  return AFFILIATE_LINKS[slug] ?? null;
}

export interface AffiliateRegistrySummaryItem {
  slug: string;
  partner: AffiliatePartner;
  label: string;
  url: string;
  matchType: AffiliateMatchType;
  isCustomized: boolean;
  source: "override" | "env" | "global_fallback" | "default";
}

export function getAffiliateSummaryForSlug(
  slug: string
): AffiliateRegistrySummaryItem | null {
  const overrides = readAffiliateOverrides();
  const resolved = resolveAffiliateTarget(slug);
  if (!resolved) return null;

  if (overrides[slug]) {
    return {
      slug,
      partner: resolved.partner,
      label: resolved.label,
      url: resolved.url,
      matchType: resolved.matchType ?? "direct_affiliate",
      isCustomized: true,
      source: "override",
    };
  }

  if (
    GLOBAL_AFFILIATE_KEYS.includes(slug as GlobalAffiliateKey) &&
    getEnvGlobalUrl(slug as GlobalAffiliateKey)
  ) {
    return {
      slug,
      partner: resolved.partner,
      label: resolved.label,
      url: resolved.url,
      matchType: resolved.matchType ?? "sourcing_portal",
      isCustomized: true,
      source: "env",
    };
  }

  if (
    slug.startsWith("cj-") &&
    (overrides["cj-home"]?.url || getEnvGlobalUrl("cj-home"))
  ) {
    return {
      slug,
      partner: resolved.partner,
      label: resolved.label,
      url: resolved.url,
      matchType: "sourcing_portal",
      isCustomized: true,
      source: "global_fallback",
    };
  }

  if (
    slug.startsWith("ae-") &&
    (overrides["aliexpress-home"]?.url || getEnvGlobalUrl("aliexpress-home"))
  ) {
    return {
      slug,
      partner: resolved.partner,
      label: resolved.label,
      url: resolved.url,
      matchType: "sourcing_portal",
      isCustomized: true,
      source: "global_fallback",
    };
  }

  return {
    slug,
    partner: resolved.partner,
    label: resolved.label,
    url: resolved.url,
    matchType: resolved.matchType ?? "search_fallback",
    isCustomized: false,
    source: "default",
  };
}
