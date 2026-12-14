# Under200g Beginner Launch & Monetization Guide

This guide walks you step-by-step from running Under200g on your computer to going live on a custom domain, collecting emails, and earning affiliate commissions.

---

## Step 1: Run & Test Locally

In PowerShell (inside the project folder):

```powershell
# Install dependencies (first time only)
npm.cmd install

# Validate all drop JSON files against Under200g rules
npm.cmd run validate:drops

# Start local dev server
npm.cmd run dev
```

Open `http://localhost:3000` in your browser.
- Try clicking any drop card, or visit `http://localhost:3000/014` to test numeric ID short-link redirects!
- Try visiting `/stack`, `/about`, `/disclosure`, `/privacy`, `/terms`.
- Try submitting an email in the Weekly Radar form (without Beehiiv keys configured, it runs in safe demo mode and logs the test signup).

---

## Step 2: Deploy Free on Vercel (5 Minutes)

1. Create a free account at [GitHub](https://github.com) and push this folder as a new repository (e.g., `under200g`).
2. Create a free account at [Vercel](https://vercel.com) and click **Add New → Project**.
3. Import your `under200g` GitHub repository.
4. Keep the default Next.js build settings and click **Deploy**.
5. Within 2 minutes, you'll get a live HTTPS link (like `under200g.vercel.app`).

### Connect Your Custom Domain (`Under200g.com`)
1. Purchase your domain on **Cloudflare Registrar** (at-cost pricing, ~$10/yr) or **Namecheap / Porkbun**.
2. In Vercel Project → **Settings → Domains**, add `under200g.com` and `www.under200g.com`.
3. Copy the DNS records Vercel shows you (an `A` record for `@` and a `CNAME` for `www`) into your domain registrar's DNS panel.
4. In Vercel → **Settings → Environment Variables**, set:
   - `NEXT_PUBLIC_SITE_URL` = `https://under200g.com`

---

## Step 3: Connect Beehiiv Newsletter (Free up to 2,500 Subscribers)

1. Sign up free at [Beehiiv](https://www.beehiiv.com) and create your publication (`Under200g Weekly Radar`).
2. In Beehiiv Dashboard → **Settings → Integrations → API**:
   - Copy your **Publication ID** (starts with `pub_...`).
   - Create an **API Key**.
3. Add both to `.env.local` (for local testing) and Vercel **Settings → Environment Variables**:
   - `BEEHIIV_API_KEY` = `your_api_key`
   - `BEEHIIV_PUBLICATION_ID` = `pub_xxxxxxxx`
4. Redeploy once in Vercel. Every email submitted on Under200g now flows straight into Beehiiv automatically.

---

## Step 4: Connect Google Analytics 4 (GA4)

1. Go to [Google Analytics](https://analytics.google.com) → Create Property → Web Stream (`https://under200g.com`).
2. Copy your **Measurement ID** (`G-XXXXXXXXXX`).
3. Add to Vercel **Settings → Environment Variables**:
   - `NEXT_PUBLIC_GA_ID` = `G-XXXXXXXXXX`
4. Under200g automatically fires a custom `affiliate_click` event (with `slug`, `partner`, and `source_page`) whenever a visitor clicks an affiliate CTA. In GA4 → **Admin → Events**, mark `affiliate_click` as a **Key Event** to track outbound conversion rate per drop.

---

## Step 5: Apply for Affiliate Programs (In Recommended Order)

**Important:** Apply **after** your site is live with at least 6–10 quality teardowns and all compliance pages (`/about`, `/disclosure`, `/privacy`, `/terms`) live.

| Partner | Where to Apply | Monetization Type |
| :--- | :--- | :--- |
| **CJdropshipping** | CJdropshipping Affiliate Portal | Order / fulfillment referral commissions; supports product-specific deep links |
| **Zendrop** | Zendrop Partner / Affiliate Program (PartnerStack / Tapfiliate) | Recurring subscription & order commissions |
| **AutoDS** | AutoDS Affiliate Program | Recurring SaaS commissions (up to 20%+) |
| **Minea** | Minea Affiliate Program | Recurring SaaS commissions (up to 30%) |
| **Shopify** | Shopify Affiliate Program (Impact.com) | High fixed CPA per paid merchant referral |
| **AliExpress** | AliExpress Portals (`portals.aliexpress.com`) | Per-order commission + easy product deep links for sample testing |

### Updating Your Affiliate Links (1 File!)
Once approved, open [data/affiliates.ts](file:///d:/MyGoogleAIProjects/MicroNoveltySourcingRadar/data/affiliates.ts) and replace the placeholder URLs with your real tracking links:
- Global SaaS links (`autods`, `minea`, `shopify`, `zendrop`) automatically update across the entire site.
- Product-specific deep links (e.g., `cj-014`, `ae-014`) can point directly to the exact sourcing listing or search query for each drop.

---

## Step 6: Set Up Local Sourcing Studio (`/admin`) & Weekly Auto-Sourcing

Under200g ships with a private **Local Sourcing & Approval Studio** at `http://localhost:3000/admin` (automatically disabled with HTTP 404 on Vercel production so visitors never see it).

### Enable AI Teardown + Nano Banana Studio Rendering (2 Minutes)
1. Get a free API key from [Google AI Studio](https://aistudio.google.com/apikey).
2. Copy `.env.example` to `.env.local` and set:
   - `GEMINI_API_KEY=your_gemini_key`
3. Restart `npm.cmd run dev` and open `http://localhost:3000/admin`:
   - Upload any real 1688 / Douyin / supplier photo, enter weight (`<200g`) and RMB/USD cost, and click **生成草稿 & 体检** — Gemini 4 Hydrogen audits SOP rules & writes the full B2B English teardown, while Nano Banana 2.1 optionally renders a clean `4:3` studio shot strictly faithful to your real photo!
   - Inspect original vs. studio photo side-by-side, then click **立即上线** or **排期定时上线**.

### Enable Twice-Weekly Scheduled Auto-Discovery (CJdropshipping API + GitHub Actions)
1. Once your CJdropshipping account is active, generate an API key in **CJdropshipping → Authorization → API**.
2. Add `CJ_API_KEY` and `GEMINI_API_KEY` to:
   - `.env.local` (to trigger manually via `/admin` or `npm.cmd run source:auto`)
   - GitHub Repo → **Settings → Secrets and variables → Actions** (powers `.github/workflows/weekly-sourcing-radar.yml` every Monday & Thursday at 02:00 UTC, opening a PR into `content/drafts/` for your 3-minute approval — never auto-publishing unchecked items!).

---

## Step 7: Your Weekly Operating Rhythm

1. **Weekend (30–45 mins):** Find 3 lightweight hits on Douyin / Xiaohongshu / 1688, generate 3 JSON files with `docs/DROP_AUTHORING_PROMPT.md`, save images to `public/images/drops/`, set `publishedAt` for Mon / Wed / Fri, run `npm.cmd run validate:drops`, and push to GitHub.
2. **Mon / Wed / Fri (15 mins):** Post 1 short TikTok / Reels / X clip using the drop's `3-Second TikTok Viral Hook` and direct viewers to `under200g.com/014` (your numeric short link).
3. **Friday:** Send the 3-minute **Friday Radar** roundup in Beehiiv linking back to the 3 teardowns of the week.
