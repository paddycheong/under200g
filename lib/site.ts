export const SITE_NAME = "Under200g";
export const SITE_TAGLINE = "China-to-West Micro-Novelty Sourcing Radar";
export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL || "https://under200g.dpdns.org"
).replace(/\/+$/, "");

export const SITE_EMAIL =
  process.env.NEXT_PUBLIC_SITE_EMAIL || "privacy@under200g.dpdns.org";

export const SITE_DESCRIPTION =
  "Curated Chinese micro-novelty teardowns strictly under 200g, battery-free, dry-shipped, and structured for $24.99+ bundle retail ($15+ gross margin), 2 to 4 months ahead of Western ad spy tools.";

export const LEGAL_DISCLOSURES = {
  affiliateShort:
    "Under200g is reader-supported. Some links on this site (including links to sourcing agents, suppliers, and ecommerce software) are affiliate links. If you sign up or place an order through them, we may earn a commission at no extra cost to you.",
  noFulfillment:
    "Under200g provides independent product research and supply chain intelligence only. We do not sell, store, ship, or handle physical inventory. All purchases, fulfillment, customs clearance, and intellectual property checks are solely between you and the third-party supplier or platform. Always conduct your own patent and trademark checks before running paid ads.",
};
