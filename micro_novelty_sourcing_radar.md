# Project Specification: China-to-West Micro-Novelty Sourcing Radar (MVP)

> **Document Purpose:** This is an actionable Product Requirements Document (PRD) and Technical Specification designed for AI-assisted development and rapid MVP deployment.

---

## 1. Project Overview & Business Model

* **Project Concept:** A B2B Supply Chain Intelligence & Product Radar web application targeting overseas dropshippers (Shopify, TikTok Shop, eBay sellers).
* **Core Value Proposition:** Curate emerging Chinese micro-novelty products (**under 200g**, low shipping risk, high bundle margin) spotted on Douyin, Xiaohongshu, and 1688 **2–4 months before** they saturate Western ad spy tools.
* **Strict Business Boundary (Pure Information Arbitrage):**
  * **NO** e-commerce checkout, shopping cart, or payment gateway.
  * **NO** inventory, warehousing, or logistics handling.
  * **100% Monetization via Affiliate Links:** B2B Fulfillment (CJdropshipping, Zendrop, AliExpress) + Ecommerce SaaS (Shopify, AutoDS, Minea) + Newsletter lead capture.
* **Brand Placeholder:** `[BrandName]` (Suggested domains: `Under200g.com`, `MicroDropRadar.com`, `ChinaMicroSignal.com`).

---

## 2. Recommended Tech Stack (MVP)

Designed for zero/low server cost, instant global edge loading (PageSpeed > 90), and easy content updates:

* **Framework:** Next.js (App Router) + TypeScript
* **Styling:** Tailwind CSS + Lucide Icons
* **Data Layer (MVP):** Local TypeScript/JSON or MDX files (structured for easy future migration to Notion API, Airtable, or Supabase)
* **Newsletter Capture:** Webhook / API integration ready for Beehiiv, Kit (ConvertKit), or Brevo (MVP can use a clean form with API route placeholder)
* **Analytics:** Google Analytics 4 (GA4) with custom outbound click event tracking
* **Deployment:** Vercel or Cloudflare Pages

---

## 3. Site Map & Page Specifications

### 3.1 Home Page (`/`)
1. **Announcement Bar:** Sticky top bar promoting the Free Weekly Radar newsletter.
2. **Header Navigation:** Brand Logo + Links (`Fresh Drops`, `Sourcing Stack`, `Weekly Radar`, `About`) + Search trigger.
3. **Hero Section:** High-trust, analytical B2B positioning + Dual CTAs (`Browse Fresh Drops`, `Get the Free Weekly Radar`).
4. **Value Props (3-Column Grid):** Time-gap advantage, Under-200g low-headache vetting, Bundle & Organic TikTok focus.
5. **Fresh Drops Directory (Core Interactive Module):**
   * **Search Bar:** Instant search by Drop Number (e.g., `#014`) or keyword.
   * **Filter Chips (Multi-select or single-select):** `All Drops`, `Under $5 Landed`, `Zero Battery`, `ASMR / Visual Hook`, `Bundle-Ready`, `Desk & EDC`, `Pet Quirks`.
   * **Product Cards Grid:** Displays Thumbnail, Drop `#ID`, Title, Key Tags, Weight, Est. Landed Cost, Bundle Target Price, and CTA (`Read Teardown & Source Links →`).
6. **Newsletter Capture Section:** Email input + Friday Radar pitch.
7. **Footer:** Navigation links + Compliance links (`/privacy`, `/terms`, `/disclosure`) + FTC Affiliate Disclosure + No-Fulfillment Disclaimer.

### 3.2 Product Teardown Detail Page (`/drops/[slug]`)
* **Header:** Drop `#ID`, Title, Quick Tags (`Zero Battery`, `~18g`, `ASMR Hook`, `Bundle-Ready`).
* **Visual Area:** Product image gallery / GIF preview placeholder.
* **Structured Intelligence Blocks:**
  1. **China Trend Signal (`Why Now`):** Where and why it is trending in China vs. Western saturation status.
  2. **Unit Economics & Bundle Hack:** Factory/Dropship cost, est. lightweight shipping, solo vs. bundle pricing math, est. gross margin.
  3. **Logistics & IP Risk Check:** Exact weight, battery/liquid/magnet status, patent/trademark precautions.
  4. **3-Second TikTok Viral Hook:** Actionable visual/ASMR opening script for organic reach.
* **Affiliate Action Box (`Ready to Test This Drop?`):**
  * 4 primary outbound buttons routed through `/go/[slug]`:
    1. `Source on CJdropshipping (No MOQ)`
    2. `Check Fast US Shipping on Zendrop`
    3. `Auto-Import to Store via AutoDS`
    4. `Spy Competitor Ads on Minea`
  * Secondary beginner banner: `Start on Shopify for $1/month`.
* **Bottom Compliance Notice:** Short FTC Affiliate Disclosure.

### 3.3 Sourcing Stack Page (`/stack`)
* Curated comparison table and recommendation cards for the lean dropshipping toolkit: **CJdropshipping**, **Zendrop**, **AutoDS**, **Minea**, and **Shopify**.
* All CTAs routed via `/go/[tool-slug]`.

### 3.4 Affiliate Redirect Handler (`/go/[slug]`)
* Server-side `302` redirect route reading from a centralized `affiliates.ts` config map.
* Must enforce `rel="nofollow sponsored"` on all frontend links pointing to `/go/*`.
* Triggers a GA4 `affiliate_click` event (recording `slug`, `partner`, and `source_page`) before or during navigation.

### 3.5 Static & Compliance Pages
* `/about`: Mission statement (China supply chain insider perspective).
* `/disclosure`: Full FTC Affiliate Disclosure.
* `/privacy`: Standard Privacy Policy (GDPR/CCPA basic compliance for email collection & GA4).
* `/terms`: Terms of Use & No-Fulfillment Disclaimer.

---

## 4. Data Schema (TypeScript)

```typescript
export type FilterTag =
  | 'Under $5 Landed'
  | 'Zero Battery'
  | 'ASMR / Visual Hook'
  | 'Bundle-Ready'
  | 'Desk & EDC'
  | 'Pet Quirks'
  | 'Car & Home';

export interface DropProduct {
  id: string;                 // e.g., "014"
  slug: string;               // e.g., "mechanical-keycap-fidget-keychain"
  title: string;              // e.g., "Clicky Mechanical Keycap Fidget Keychain"
  shortSummary: string;
  imageUrl: string;
  publishedAt: string;        // ISO Date
  tags: FilterTag[];
  specs: {
    weightGrams: number;      // Strictly < 200
    hasBattery: boolean;
    hasLiquid: boolean;
    estProductCostUsd: number;
    estShippingUsd: number;
    estLandedCostUsd: number;
    recommendedBundlePriceUsd: number;
    estGrossMarginUsd: number;
  };
  intelligence: {
    chinaSignal: string;
    bundleHack: string;
    riskCheck: string;
    viralHookScript: string;
  };
  affiliateSlugs: {
    cj: string;               // Maps to /go/[slug]
    zendrop?: string;
    autods: string;
    minea: string;
  };
}
```

### Sample Data Entry (Drop `#014`)
* **Title:** Clicky Mechanical Keycap Fidget Keychain
* **Weight:** `18g` | **Zero Battery:** `true` | **Est. Landed:** `$4.80` | **Bundle Target:** `$24.99`
* **China Signal:** Over 1M+ likes across multiple Douyin desk-gadget clips in the last 14 days; Western stores only carry basic single-color versions while transparent/multi-key variants remain untapped.
* **Bundle Hack:** Selling solo at `$9.99` kills ad ROI. Package as a "3-Pack Mystery Fidget Bundle" with extra keycaps (Total landed ~$7.50, sell at `$22.99–$24.99` for `$15+` gross margin).
* **Risk Check:** Pure ABS plastic + mechanical switch. Zero battery, zero liquid, low breakage. Avoid copyrighted anime/character keycaps; stick to translucent or minimalist industrial molds.
* **Viral Hook:** Start with 3 seconds of pure, close-mic rapid clicking ASMR (no talking). Text overlay: *"POV: You have ADHD in a boring Zoom meeting..."*

---

## 5. UI/UX Design Guidelines

* **Aesthetic:** Clean, modern, analytical B2B SaaS / Intelligence Radar look (inspired by Linear, Stripe, or Exploding Topics). Avoid spammy "get rich quick" dropshipping colors.
* **Color Palette:** Crisp light mode default (Slate/Zinc neutrals, high-contrast dark text, subtle emerald green accents for profit/margin badges, amber badges for risk flags).
* **Typography:** Inter or Plus Jakarta Sans for UI; JetBrains Mono / tabular-nums for all prices, weights, and `#ID` numbers to emphasize data precision.
* **Mobile-First:** Majority of traffic will arrive from TikTok / Reels / X bios on mobile devices. The `#ID` search bar and Filter Chips must be immediately accessible above the fold on mobile.

---

## 6. Core English Copywriting (Ready to Use)

### Announcement Bar
> Free Weekly Radar: Get 3 untapped Chinese micro-gadgets (under 200g) before they hit Western TikTok feeds → **Join Free**

### Hero Section
* **Eyebrow:** `CHINA-TO-WEST SUPPLY CHAIN INTELLIGENCE`
* **H1:** `Spot Viral Micro-Gadgets in China Before They Saturate Your Feed.`
* **Subheadline:** `Curated novelty drops under 200g—sourced directly from Chinese trend channels. Every breakdown includes real landed costs, bundle pricing math, compliance flags, and 3-second TikTok hooks. Zero fluff, no $9.99 margin traps.`
* **Primary CTA:** `Browse Fresh Drops`
* **Secondary CTA:** `Get the Free Weekly Radar`

### 3 Value Propositions
1. **2–4 Months Ahead of Spy Tools:** By the time a product shows up on Western ad spy tools, CPMs are already cooked. We track emerging novelty trends on Douyin, Xiaohongshu, and 1688 while they are still fresh.
2. **Strictly Under 200g & Low-Headache:** Every pick is vetted for lightweight air shipping. We prioritize non-battery, non-liquid, and non-fragile micro-items so you avoid customs holds and refund spikes.
3. **Built for Bundles & Organic Reach:** Cheap gadgets fail when sold solo. Each teardown gives you a proven bundle angle to lift AOV above $24.99—plus the exact visual or ASMR hook to test on TikTok Organic.

### Action Box Copy (Detail Page)
* **Heading:** `Ready to Test This Drop?`
* **Subtext:** `Compare sourcing options, verify current competition, and push this product to your store in minutes.`
* **Buttons:**
  * `Source on CJdropshipping (No MOQ)` — *Best for custom bundles & global fulfillment*
  * `Check Fast US Shipping on Zendrop` — *Alternative supplier for faster domestic delivery*
  * `Auto-Import to Store via AutoDS` — *Automate product listing & inventory sync*
  * `Spy Competitor Ads on Minea` — *Check if Western stores are scaling this yet*
* **Beginner Footer:** `Haven't launched your store yet? Start on Shopify for $1/month and test your first 3 micro-products this weekend.`

### Newsletter Capture
* **Heading:** `Don't Source Yesterday's Winners.`
* **Body:** `Every Friday, we send 1 short email featuring 3 lightweight Chinese novelty picks—complete with factory cost estimates, risk checks, and TikTok script hooks. Read in 3 minutes.`
* **Placeholder:** `Enter your best email...`
* **Button:** `Send Me the Friday Radar`
* **Micro-copy:** `100% free. Strictly sourcing intel—no course pitches, unsubscribe anytime.`

### Mandatory Legal Disclaimers (Footer)
* **Affiliate Disclosure:** `[BrandName] is reader-supported. Some links on this site—including links to sourcing agents, suppliers, and ecommerce software—are affiliate links. If you sign up or place an order through them, we may earn a commission at no extra cost to you.`
* **No-Fulfillment Disclaimer:** `[BrandName] provides independent product research and supply chain information only. We do not sell, store, ship, or handle physical inventory. All purchases, fulfillment, customs clearance, and intellectual property verification are solely between you and the third-party supplier or platform. Always conduct your own patent and trademark checks before running paid ads.`

---

## 7. Execution Roadmap for Antigravity

Execute the build in the following order:

1. **Step 1: Project Initialization**
   * Scaffold Next.js (App Router) + TypeScript + Tailwind CSS + Lucide Icons.
   * Set up clean folder structure (`/app`, `/components`, `/data`, `/lib`).
2. **Step 2: Data & Redirect Engine**
   * Create `/data/drops.ts` using the `DropProduct` interface and populate with 6 realistic mock micro-novelty products (including Drop `#014`) so the directory and filters can be tested thoroughly.
   * Create `/data/affiliates.ts` and implement `/app/go/[slug]/route.ts` for `302` redirects.
3. **Step 3: Core Pages & Interactive UI**
   * Build the Home Page (`/`) with working real-time `#ID`/keyword search and Tag Filter Chips.
   * Build the Product Teardown Page (`/drops/[slug]`) with the Unit Economics card, Risk Check badges, Viral Hook box, and 4-button Affiliate Action Box.
   * Build the Sourcing Stack Page (`/stack`) and Compliance Pages (`/about`, `/disclosure`, `/privacy`, `/terms`).
4. **Step 4: Newsletter & Analytics Hooks**
   * Build a clean Newsletter API route (`/api/subscribe`) ready to connect to Beehiiv/Kit API keys via `.env.local`.
   * Add GA4 script integration via `NEXT_PUBLIC_GA_ID` and wire up `trackAffiliateClick(slug, partner)` helper.
5. **Step 5: SEO & QA**
   * Add dynamic `generateMetadata` for every drop page, `sitemap.ts`, and `robots.ts`.
   * Verify mobile responsiveness, zero broken links, and `rel="nofollow sponsored"` on all affiliate links.