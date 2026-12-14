# Under200g Sourcing SOP & Curation Rules

> **Core Positioning:** China-to-West micro-novelty supply chain radar. Every published drop is pre-vetted so overseas dropshippers can test lightweight, low-headache, bundle-ready novelty products 2–4 months before they saturate Western ad spy tools.

---

## 1. Site-Wide Mandatory Baseline (All Drops Must Pass)

These are **not optional filters** — every product published on Under200g must satisfy all five criteria:

1. **Single-Unit Weight `< 200g`**
   - Strictly under `200g` per single unit.
   - Sweet spot: `15g–85g`, leaving headroom to bundle 2–3 units under `200g` total shipping weight.
2. **Zero Battery & Zero Liquid/Powder**
   - `hasBattery: false`, `hasLiquid: false` (enforced by automated validator `npm run validate:drops`).
   - Avoids DG (Dangerous Goods) surcharges, customs holds, and safety returns.
   - **Small Magnets Exception:** Weak/small magnets (e.g., fridge gimmicks, magnetic sliders, desk cable clips) are **allowed**, provided `hasMagnet: true` is set so the teardown automatically renders the amber warning badge (`Small Magnet — Use Magnetic Line`).
3. **Clean IP & Low-Risk Compliance**
   - Zero copyrighted characters/logos (Sanrio, Disney, Pokémon, anime IP, brand trademarks).
   - If a Douyin hit features a licensed character, source the **minimalist / translucent / unbranded industrial mold** on 1688 instead.
   - Zero ingestibles, skincare/topicals, medical/health claims (FDA triggers), or fragile thin glass.
4. **Bundle-Ready Margin Structure (`$22.99+` AOV)**
   - Never rely on selling a single unit at `$9.99`.
   - Every product must naturally support a **2x–5x pack, mystery color bundle, refill kit, or gift duo** priced at `$22.99–$34.99+` with at least **`$15+` estimated gross margin**.
   - **Target Landed Cost:** Primarily `≤ $5.00` per single unit (sourcing + lightweight direct shipping). Rare high-margin hits may go up to `$6.00–$7.00` landed (`estLandedCostUsd <= 7.00` hard cap).
   - **USD-Only Public Display:** Always present costs in USD estimates (never expose raw 1688 RMB links on the site, protecting CJdropshipping/Zendrop/AliExpress affiliate conversions).
5. **3-Second Visual or ASMR Hook**
   - Must pass at least one test:
     - **Muted 3-Second Clarity:** A scrolling viewer immediately wonders *"Wait, what is that?"* with the sound off.
     - **Addictive ASMR Audio:** Crisp mechanical click, magnetic snap, peel, rattle, or pop.

---

## 2. Four Core Categories

All drops belong to exactly one primary category:

| Category | Examples | Why It Converts |
| :--- | :--- | :--- |
| **`Desk & EDC`** | Mechanical keycap fidgets, magnetic cable anchors, mini desk vacuum brushes, pocket multitools | High impulse gift/self-treat rate; office/WFH TikTok audience; easy 3-pack bundles |
| **`Pet Quirks`** | Finger silicone massage brushes, hilarious pet sunglasses/mini props, hair-ball scraper combs | Ultra-viral organic pet Reels; owners routinely buy multi-packs for multiple rooms/pets |
| **`Car & Home`** | Vent kinetic ornaments, peel-and-stick mini trash clips, clever magnetic fridge latches | Practical "problem-solver + novelty" combo; natural 2-pack/4-pack room/car sets |
| **`Gift & Prank`** | Impossible 3D pass-through puzzles, surprise spring box cards, mini desktop launchers | Huge organic share/tag velocity ("Send this to your coworker"); high holiday/gift AOV |

---

## 3. China-to-West Signal Verification (3-Minute Audit)

### Step A: Hunt in China (Douyin, Xiaohongshu, 1688)
- Search keywords: `解压神器`, `桌搭好物`, `打工人摸鱼`, `车内创意好物`, `养宠奇葩好物`, `送男生小礼物`, `整蛊小玩具`.
- Look for clips gaining **50k+ likes in the last 14 days** where comments keep asking *"求链接 / 哪里买"*.
- Reverse-image search on 1688 to verify:
  - Unit factory price (`¥3 – ¥25` / `$0.50 – $3.50`)
  - Exact single-unit weight (`< 200g`)
  - No MOQ / dropship-friendly variants & unbranded molds.

### Step B: Check Western Saturation Status
Assign one of three `saturation` levels:
- **`Untapped`** — Zero or barely any English TikTok Shop / Meta Ad activity; AliExpress/Amazon has `< 100` orders or only older basic versions.
- **`Early`** — A handful of organic English TikToks or small stores testing it; still plenty of creative angle / bundle headroom.
- **`Rising`** — Visible early ad traction on Minea / TikTok, but still room to differentiate with a stronger bundle or variant (use sparingly).

---

## 4. 100-Point Quick Scorecard (Publish Threshold: `>= 75`)

| Pillar | Max | Criteria |
| :--- | :---: | :--- |
| **Weight & Logistics Safety** | 25 | `< 100g` + zero battery/liquid/magnet/IP = `25`; `100–199g` or small magnet = `18–22` |
| **Bundle Economics** | 25 | Single landed `≤ $5` + bundle AOV `$24.99+` & margin `$15+` = `25` |
| **China-to-West Time Gap** | 25 | Spiking in China last 14 days + `Untapped` in West = `25`; `Early` = `18–22` |
| **3-Second Viral Hook** | 25 | Immediate visual curiosity or addictive ASMR sound = `25` |

---

## 5. Product Photography Authenticity Standard (Zero Fake Illustrations)

- **Real Photos First (`"photoSource": "real_photo"`):** Always start from authentic supplier/factory/sample photographs showing the true physical item, material texture, and scale.
- **Photo-Grounded Nano Banana Re-Rendering (`"photoSource": "nano_banana_ref"`):** When real photos have cluttered backgrounds, low resolution, Chinese text overlays, or insufficient angles, feed the real photo into **Nano Banana** to render a clean `4:3` studio product shot or bundle composition—strictly preserving the real object's exact geometry, parts, and materials. See `docs/NANO_BANANA_PHOTO_WORKFLOW.md`.
- **Hard Ban on Hand-Drawn/Vector Fakes:** Never draw SVG illustrations or invent ungrounded product appearances. `npm run validate:drops` automatically rejects `.svg` files and requires a valid `photoSource` value.

---

## 6. Weekly Scheduled Publishing Workflow

1. **Batch-curate 3–4 drops** on the weekend using `docs/DROP_AUTHORING_PROMPT.md`.
2. Save each drop as its own JSON file in `content/drops/` (e.g., `015-magnetic-desk-cable-blocks.json`) and save 1 crisp hero image to `public/images/drops/`.
3. Set `publishedAt` to your desired future release date/time (ISO format, e.g., `"2026-12-11T14:00:00Z"`).
   - Drops with future `publishedAt` dates stay hidden automatically until the timestamp passes (Vercel ISR automatically refreshes live listings without needing a manual rebuild).
   - To preview scheduled drops locally, set `SHOW_SCHEDULED_DROPS=true` in `.env.local`.
4. Run `npm run validate:drops` to verify weight, zero-battery/liquid rules, cost math, and affiliate slug references.
5. Push to GitHub — Vercel deploys automatically!
