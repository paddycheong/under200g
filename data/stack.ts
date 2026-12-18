import type { AffiliatePartner } from "./affiliates";

export interface StackTool {
  id: string;
  name: string;
  partner: AffiliatePartner;
  role: string;
  bestFor: string;
  pricingNote: string;
  slug: string;
  ctaLabel: string;
  highlights: string[];
  recommendedBadge?: string;
}

export const SOURCING_STACK: StackTool[] = [
  {
    id: "cjdropshipping",
    name: "CJdropshipping",
    partner: "CJdropshipping",
    role: "Primary China Sourcing & Custom Bundles",
    bestFor: "Custom 2x–3x bundles, zero MOQ testing, and dedicated lightweight air lines (including small-magnet lines).",
    pricingNote: "Free to join · Pay per order",
    slug: "cj-home",
    ctaLabel: "Open CJdropshipping (No MOQ)",
    recommendedBadge: "Core Sourcing",
    highlights: [
      "Direct China factory sourcing requests by photo or SKU",
      "Custom bundle kitting & branded poly mailers without high MOQs",
      "Dedicated lightweight small-packet lines for <200g non-battery items",
    ],
  },
  {
    id: "zendrop",
    name: "Zendrop",
    partner: "Zendrop",
    role: "Fast US Fulfillment Alternative",
    bestFor: "Sellers prioritizing cleaner US shipping times, automated fulfillment, and simple dashboard UX.",
    pricingNote: "Free starter plan · Paid scaling tiers",
    slug: "zendrop",
    ctaLabel: "Check Shipping on Zendrop",
    recommendedBadge: "US Backup",
    highlights: [
      "Streamlined Shopify integration with automated order sync",
      "US-focused shipping options for validated winners",
      "Custom thank-you cards and bundle branding options",
    ],
  },
  {
    id: "autods",
    name: "AutoDS",
    partner: "AutoDS",
    role: "Listing & Inventory Automation",
    bestFor: "Testing multiple micro-novelty angles fast without manually updating stock or supplier prices.",
    pricingNote: "Low-cost starter trial",
    slug: "autods",
    ctaLabel: "Automate Imports with AutoDS",
    recommendedBadge: "Speed Layer",
    highlights: [
      "1-click product import to Shopify, eBay, and TikTok stores",
      "24/7 price & inventory monitoring to avoid out-of-stock refunds",
      "Automatic order processing and tracking number sync",
    ],
  },
  {
    id: "minea",
    name: "Dropship.io",
    partner: "Dropship.io",
    role: "Western Competitor Store & Ad Saturation Radar",
    bestFor: "Double-checking whether Western Shopify stores are already scaling paid ads and daily revenue on a China-trending item.",
    pricingNote: "Free 7-day trial · Pro plans",
    slug: "dropship",
    ctaLabel: "Verify Competition on Dropship.io",
    recommendedBadge: "Validation",
    highlights: [
      "Track live Western Shopify store revenue and active ad volume",
      "Verify if a product is truly Untapped before ordering samples",
      "Inspect competitor bundle pricing and top-converting store layouts",
    ],
  },
  {
    id: "shopify",
    name: "Shopify",
    partner: "Shopify",
    role: "Storefront & High-AOV Bundle Engine",
    bestFor: "Spinning up a clean, high-converting bundle storefront in a single weekend.",
    pricingNote: "$1/month starter promo",
    slug: "shopify",
    ctaLabel: "Start on Shopify ($1/mo)",
    recommendedBadge: "Storefront",
    highlights: [
      "Native bundle apps to push AOV from $9.99 to $24.99+",
      "Fast mobile checkout built for TikTok & Reels bio traffic",
      "Direct 1-click integrations with CJdropshipping, Zendrop, and AutoDS",
    ],
  },
  {
    id: "aliexpress",
    name: "AliExpress",
    partner: "AliExpress",
    role: "Fast Single-Unit Sample Ordering",
    bestFor: "Ordering 1–2 quick samples to film your own 3-second TikTok Organic ASMR hooks before bulk scaling.",
    pricingNote: "Pay per sample · No MOQ",
    slug: "aliexpress-home",
    ctaLabel: "Browse Samples on AliExpress",
    recommendedBadge: "Fast Samples",
    highlights: [
      "Fastest way to order 1–2 test samples for organic filming",
      "Easy variant/color comparison across multiple factories",
      "Useful pricing benchmark alongside CJdropshipping quotes",
    ],
  },
];
