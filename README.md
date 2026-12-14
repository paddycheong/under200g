# Under200g — China-to-West Micro-Novelty Sourcing Radar

A lean B2B supply chain intelligence web app curating lightweight Chinese micro-novelty products (`< 200g`, zero battery, zero liquid, bundle-ready) **2–4 months before** they saturate Western ad spy tools.

Monetized 100% via B2B fulfillment & ecommerce SaaS affiliate links (`/go/[slug]`) plus the Friday Weekly Radar newsletter — zero inventory, zero checkout, zero fulfillment liability.

## Quick Start

```powershell
npm.cmd install
npm.cmd run validate:drops
npm.cmd run dev
```

Visit `http://localhost:3000` (try `/014` to test social-bio numeric short-link redirects) and open `http://localhost:3000/admin` locally for the private **Sourcing & Approval Studio** (automatically returns 404 in production).

## Project Structure

- `content/drops/*.json` — Live & scheduled product drops (supports future `publishedAt` auto-publishing)
- `content/drafts/*.json` — Draft review queue awaiting human approval in `/admin`
- `public/images/drops/` — Real product photos & photo-grounded Nano Banana renders (never SVGs)
- `data/affiliates.ts` + `data/affiliate-overrides.json` — Centralized affiliate target map powering `/go/[slug]` (`302` redirects + `rel="nofollow sponsored"`)
- `data/stack.ts` — Curated Sourcing Stack tools shown on `/stack`
- `scripts/validate-drops.mjs` — Automated SOP, photo authenticity, math, weight, and affiliate-slug validator
- `scripts/auto-source-cj.mjs` — CJdropshipping Open API + Gemini 4 Hydrogen SOP auto-sourcer (`npm.cmd run source:dry-run` / `npm.cmd run source:auto`)
- `.github/workflows/weekly-sourcing-radar.yml` — Twice-weekly GitHub Actions auto-discovery job opening PRs into `content/drafts/`
- `SOURCING_SOP.md` — Finalized Under200g curation rules, photo authenticity standard & 100-point scorecard
- `docs/DROP_AUTHORING_PROMPT.md` — Copy-paste AI prompt to turn raw Douyin/1688 notes into validated JSON
- `docs/NANO_BANANA_PHOTO_WORKFLOW.md` — Real-photo-grounded Nano Banana studio re-rendering workflow (strictly no SVG/drawn product fakes)
- `docs/LAUNCH_GUIDE.md` — Beginner step-by-step guide for Vercel, custom domain, Beehiiv, GA4, and affiliate signups

## Environment Variables

Copy `.env.example` to `.env.local` and fill in as needed:
- `NEXT_PUBLIC_SITE_URL` — Production URL (e.g. `https://under200g.dpdns.org`)
- `NEXT_PUBLIC_GA_ID` — Google Analytics 4 Measurement ID (`G-XXXXXXXXXX`)
- `BEEHIIV_API_KEY` & `BEEHIIV_PUBLICATION_ID` — Live Beehiiv newsletter sync
- `SHOW_SCHEDULED_DROPS` — Set to `true` locally to preview scheduled future drops
