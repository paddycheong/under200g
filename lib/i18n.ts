import type {
  DropCategory,
  DropIntelligence,
  DropProduct,
  Locale,
  SaturationLevel,
  SortOption,
} from "./types";

export const SUPPORTED_LOCALES: readonly Locale[] = ["en", "es", "zh"] as const;

export const LOCALE_META: Record<
  Locale,
  { shortLabel: string; nativeName: string; htmlLang: string }
> = {
  en: { shortLabel: "EN", nativeName: "English", htmlLang: "en" },
  es: { shortLabel: "ES", nativeName: "Español", htmlLang: "es" },
  zh: { shortLabel: "中文", nativeName: "简体中文", htmlLang: "zh-CN" },
};

export const CATEGORY_LABELS: Record<Locale, Record<DropCategory, string>> = {
  en: {
    "Desk & EDC": "Desk & EDC",
    "Pet Quirks": "Pet Quirks",
    "Car & Home": "Car & Home",
    "Gift & Prank": "Gift & Prank",
  },
  es: {
    "Desk & EDC": "Escritorio y EDC",
    "Pet Quirks": "Mascotas",
    "Car & Home": "Auto y Hogar",
    "Gift & Prank": "Regalos y Bromas",
  },
  zh: {
    "Desk & EDC": "桌面与 EDC",
    "Pet Quirks": "宠物趣物",
    "Car & Home": "车载与家居",
    "Gift & Prank": "礼赠与整蛊",
  },
};

export const SATURATION_LABELS: Record<
  Locale,
  Record<SaturationLevel, { label: string; shortMeaning: string; legend: string }>
> = {
  en: {
    Untapped: {
      label: "Untapped",
      shortMeaning:
        "Near-zero Western ad spy activity or only outdated base versions on Amazon/AliExpress.",
      legend: "Wide-open window; virtually no Western ads yet.",
    },
    Early: {
      label: "Early",
      shortMeaning:
        "A handful of organic Western clips spotted; plenty of creative and bundle margin left.",
      legend: "Initial organic clips; strong room for bundle angles.",
    },
    Rising: {
      label: "Rising",
      shortMeaning:
        "Visible early paid ad traction; differentiate aggressively with bundles and variants.",
      legend: "Ads scaling; differentiate by colorway or multi-pack.",
    },
  },
  es: {
    Untapped: {
      label: "Sin explotar",
      shortMeaning:
        "Actividad publicitaria casi nula en Occidente o solo versiones básicas antiguas en Amazon/AliExpress.",
      legend: "Ventana abierta; prácticamente sin anuncios en Occidente.",
    },
    Early: {
      label: "Temprano",
      shortMeaning:
        "Algunos clips orgánicos en Occidente; amplio margen creativo y de paquetes.",
      legend: "Primeros clips orgánicos; gran margen para paquetes.",
    },
    Rising: {
      label: "En alza",
      shortMeaning:
        "Tracción temprana en anuncios pagos; diferénciate con paquetes y colores.",
      legend: "Anuncios creciendo; diferénciate por color o multipack.",
    },
  },
  zh: {
    Untapped: {
      label: "蓝海未饱和",
      shortMeaning:
        "欧美广告监测工具几乎零曝光，或 Amazon/AliExpress 上仅有老旧基础款。",
      legend: "黄金窗口期，欧美几乎尚无付费投流竞争。",
    },
    Early: {
      label: "早期起量",
      shortMeaning:
        "欧美刚开始出现少量自然流量短视频，组合套装与创意空间依然充足。",
      legend: "刚有少量自然流量测试，适合切入组合装打法。",
    },
    Rising: {
      label: "升温竞争",
      shortMeaning:
        "已出现明显付费广告起量，建议通过配色或组合套装强势差异化。",
      legend: "广告逐步放大，需靠配色或套装拉高客单价。",
    },
  },
};

export const SORT_LABELS: Record<Locale, Record<SortOption, string>> = {
  en: {
    newest: "Sort: Newest",
    "highest-margin": "Sort: Highest Margin",
    "lowest-cost": "Sort: Lowest Landed Cost",
    lightest: "Sort: Lightest Weight",
  },
  es: {
    newest: "Orden: Más recientes",
    "highest-margin": "Orden: Mayor margen",
    "lowest-cost": "Orden: Menor costo puesto",
    lightest: "Orden: Más livianos",
  },
  zh: {
    newest: "排序：最新发布",
    "highest-margin": "排序：毛利最高",
    "lowest-cost": "排序：单件到手成本最低",
    lightest: "排序：克重最轻",
  },
};

export interface SiteDictionary {
  skipToMain: string;
  header: {
    brandSubtitle: string;
    freshDrops: string;
    sourcingStack: string;
    methodology: string;
    searchDrops: string;
    fridayRadar: string;
    latestDrop: string;
    getFreeFridayRadar: string;
    openMenu: string;
    closeMenu: string;
    siteNavigation: string;
    languageLabel: string;
  };
  quickSearch: {
    dialogLabel: string;
    placeholder: string;
    clear: string;
    close: string;
    noMatchesPrefix: string;
    tryDropId: string;
    or: string;
    clearSearch: string;
    landed: string;
    margin: string;
    arrowsHint: string;
    escHint: string;
  };
  footer: {
    summary: string;
    tagline: string;
    radarHeading: string;
    freshDropsDirectory: string;
    sourcingStack: string;
    fridayWeeklyRadar: string;
    methodologyAbout: string;
    complianceHeading: string;
    ftcDisclosure: string;
    privacyPolicy: string;
    termsOfUse: string;
    affiliateDisclosureTitle: string;
    affiliateShort: string;
    readFullDisclosure: string;
    noFulfillmentTitle: string;
    noFulfillment: string;
    allRightsReserved: string;
    directLinkPrefix: string;
  };
  home: {
    heroTitle: string;
    heroSubtitle: string;
    baselineAria: string;
    under200gSingle: string;
    batteryFree: string;
    zeroLiquid: string;
    bundleRetail: string;
    viralHook: string;
    inspectDrop: string;
    sourcingStackCta: string;
    envelopeHeader: string;
    latestOf: string;
    liveDropsCount: string;
    avgSingleLanded: string;
    avgBundleProfit: string;
    vettingHeading: string;
    pillar1Title: string;
    pillar1Body: string;
    pillar2Title: string;
    pillar2Body: string;
    pillar3Title: string;
    pillar3Body: string;
    radarHeading: string;
    radarBody: string;
    previewHeader: string;
    previewReadTime: string;
    nextUntappedPick: string;
    under200gLabel: string;
  };
  directory: {
    ofLiveDrops: string;
    showingOfLiveDrops: string;
    reset: string;
    filterAndSort: string;
    untappedShortNote: string;
    untappedDesktopNote: string;
    retiredDesktopNote: string;
    searchPlaceholder: string;
    searchAria: string;
    clearSearchAria: string;
    sortAria: string;
    allDrops: string;
    exactMatch: string;
    pressEnter: string;
    openTeardown: string;
    noMatchesQuery: string;
    noMatchesCat: string;
    noMatchesHint: string;
    resetFilters: string;
    under5Landed: string;
    twentyPlusProfit: string;
    smallMagnet: string;
    landed: string;
    bundle: string;
    margin: string;
    readTeardownCta: string;
  };
  weightGauge: {
    single: string;
    cap: string;
    over200gBundle: string;
    max: string;
  };
  saturation: {
    prefix: string;
    whatMeansPrefix: string;
    whatMeansSuffix: string;
    closeAria: string;
  };
  newsletter: {
    emptyError: string;
    invalidError: string;
    genericError: string;
    networkError: string;
    successHeading: string;
    defaultSuccess: string;
    browseLive: string;
    addAnother: string;
    placeholder: string;
    ariaLabel: string;
    joining: string;
    submitCta: string;
    helper: string;
  };
  dropPage: {
    allVettedDrops: string;
    dropLabel: string;
    verifiedRealPhoto: string;
    studioRenderNote: string;
    verifiedDate: string;
    landed: string;
    target: string;
    margin: string;
    chinaSignalTitle: string;
    bundleHackTitle: string;
    logisticsTitle: string;
    battery: string;
    noBattery: string;
    liquid: string;
    dry: string;
    magnet: string;
    smallFlagged: string;
    noMagnet: string;
    magnetWarningLead: string;
    magnetWarningBody: string;
    unitEconomicsTitle: string;
    grossBadge: string;
    estSourcingCost: string;
    estAirPacketShip: string;
    singleLandedCost: string;
    bundleLanded: string;
    recommendedRetail: string;
    estBundleProfit: string;
    bundleSavingsPrefix: string;
    bundleCombinedLabel: string;
    bundleMultiPackNote: string;
    excludesFeesNote: string;
    nextVettedDrop: string;
    moreVettedDrops: string;
    viewAll: string;
    bundleMarginLabel: string;
    inspectTeardown: string;
    bottomRadarTitle: string;
    bottomRadarSubtitle: string;
  };
  affiliateBox: {
    headingPrefix: string;
    subtitle: string;
    cjDirectTitle: string;
    cjDirectSub: string;
    cjPortalTitle: string;
    cjPortalSub: string;
    aeSimilarTitle: string;
    aeSimilarSub: string;
    aePortalTitle: string;
    aePortalSub: string;
    toolkitToggle: string;
    platformTools: string;
    toolkitIntro: string;
    mineaTitle: string;
    mineaSub: string;
    autodsTitle: string;
    autodsSub: string;
    zendropTitle: string;
    zendropSub: string;
    noStoreYet: string;
    shopifyCta: string;
    shopifySuffix: string;
    disclosureText: string;
    ftcDisclosure: string;
    mobileCjCta: string;
    mobileProfit: string;
    copyHook: string;
    copied: string;
    viewHook: string;
  };
  storyboard: {
    title: string;
    copyHookScript: string;
    copiedScript: string;
    selectToCopy: string;
    beat1: string;
    beat2: string;
    copyOverlay: string;
    copied: string;
    selectText: string;
    beatProtocolPrefix: string;
    beatProtocolBody: string;
  };
  copyShortLink: {
    copy: string;
    copied: string;
    failed: string;
  };
  stack: {
    title: string;
    subtitle: string;
    disclosureLead: string;
    ftcDisclosure: string;
    starterHeading: string;
    starterBody: string;
    openCjFree: string;
    shopifyMo: string;
    optionalPrefix: string;
    whatToCheck: string;
    readyHeading: string;
    readyBody: string;
    browseDrops: string;
    stages: {
      stageLabel: string;
      heading: string;
      subtitle: string;
    }[];
    tools: Record<
      string,
      {
        pricingNote: string;
        bestFor: string;
        ctaLabel: string;
        recommendedBadge: string;
        highlights: string[];
      }
    >;
  };
  about: {
    title: string;
    p1: string;
    p2Prefix: string;
    p2Suffix: string;
    standardHeading: string;
    standards: { lead: string; body: string }[];
    freeHeading: string;
    freeBodyPrefix: string;
    ftcDisclosure: string;
    browseDrops: string;
    exploreStack: string;
  };
  legal: {
    lastUpdated: string;
    seeAlso: string;
    disclosureTitle: string;
    summaryLabel: string;
    disclosureSections: { title: string; paragraphs: string[] }[];
    privacyTitle: string;
    privacyIntro: string;
    privacyList: { lead: string; body: string }[];
    privacySections: { title: string; body: string }[];
    termsTitle: string;
    noFulfillmentNotice: string;
    termsSections: { title: string; body: string }[];
  };
  notFound: {
    title: string;
    bodyPrefix: string;
    bodySuffix: string;
    browseDrops: string;
    viewStack: string;
  };
}

export const DICTIONARY: Record<Locale, SiteDictionary> = {
  en: {
    skipToMain: "Skip to main content",
    header: {
      brandSubtitle: "Air-Packet Radar",
      freshDrops: "Fresh Drops",
      sourcingStack: "Sourcing Stack",
      methodology: "Methodology",
      searchDrops: "Search drops",
      fridayRadar: "Friday Radar",
      latestDrop: "Latest Drop",
      getFreeFridayRadar: "Get the Free Friday Radar",
      openMenu: "Open navigation menu",
      closeMenu: "Close navigation menu",
      siteNavigation: "Site navigation",
      languageLabel: "Switch website language",
    },
    quickSearch: {
      dialogLabel: "Search Under200g drops",
      placeholder: "Search #014 or product keyword...",
      clear: "Clear",
      close: "Close search dialog",
      noMatchesPrefix: "No vetted drops match",
      tryDropId: "Try a live Drop ID like",
      or: "or",
      clearSearch: "clear your search",
      landed: "Landed",
      margin: "Margin",
      arrowsHint: "Use ↑ ↓ and Enter to open",
      escHint: "Esc to close",
    },
    footer: {
      summary:
        "Independent China-to-West supply chain intelligence for dropshippers. Every drop is vetted under 200g, battery-free, dry-shipped, and structured for high-margin bundles.",
      tagline: "Pure intelligence · Zero inventory · Affiliate supported",
      radarHeading: "Radar",
      freshDropsDirectory: "Fresh Drops Directory",
      sourcingStack: "Sourcing Stack",
      fridayWeeklyRadar: "Friday Weekly Radar",
      methodologyAbout: "Methodology & About",
      complianceHeading: "Compliance & Policies",
      ftcDisclosure: "FTC Affiliate Disclosure",
      privacyPolicy: "Privacy Policy",
      termsOfUse: "Terms of Use & No-Fulfillment Disclaimer",
      affiliateDisclosureTitle: "Affiliate Disclosure",
      affiliateShort:
        "Under200g is reader-supported. Some links on this site (including links to sourcing agents, suppliers, and ecommerce software) are affiliate links. If you sign up or place an order through them, we may earn a commission at no extra cost to you.",
      readFullDisclosure: "Read full disclosure",
      noFulfillmentTitle: "No-Fulfillment Disclaimer",
      noFulfillment:
        "Under200g provides independent product research and supply chain intelligence only. We do not sell, store, ship, or handle physical inventory. All purchases, fulfillment, customs clearance, and intellectual property checks are solely between you and the third-party supplier or platform. Always conduct your own patent and trademark checks before running paid ads.",
      allRightsReserved: "All rights reserved.",
      directLinkPrefix: "Direct link any drop via",
    },
    home: {
      heroTitle:
        "Spot viral Chinese micro-gadgets before they saturate Western feeds.",
      heroSubtitle:
        "Every teardown is pre-vetted under 200g from Douyin, Xiaohongshu, and direct factory channels with real USD landed costs, bundle retail above $24.99, and copy-ready 3-second TikTok hooks.",
      baselineAria: "Mandatory Under200g curation baseline",
      under200gSingle: "<200g Single Unit",
      batteryFree: "Battery-Free",
      zeroLiquid: "Zero Liquid",
      bundleRetail: "$24.99+ Bundle Retail",
      viralHook: "3s Viral Hook",
      inspectDrop: "Inspect Latest Drop",
      sourcingStackCta: "Sourcing Stack",
      envelopeHeader: "AIR-PACKET ENVELOPE · 0–200G",
      latestOf: "LATEST 3 OF",
      liveDropsCount: "LIVE DROPS",
      avgSingleLanded: "Avg. Single Landed",
      avgBundleProfit: "Avg. Bundle Profit",
      vettingHeading:
        "Why every pick clears customs fast and avoids $9.99 margin traps.",
      pillar1Title: "Ahead of Western Ad Spy Tools",
      pillar1Body:
        "Once a gadget ranks on Western ad spy tools, ad CPMs (cost per 1,000 views) are already crowded. We track emerging novelty traction on Douyin, Xiaohongshu, and factory runs while competition stays thin.",
      pillar2Title: "Air-Packet Safe & Low-Headache",
      pillar2Body:
        "Every pick passes strict lightweight air-packet rules: zero batteries, zero liquids, zero fragile glass, and upfront flags for small magnets so you avoid customs holds and refund spikes.",
      pillar3Title: "Engineered for Bundles & Organic Reach",
      pillar3Body:
        "Single cheap gadgets bleed ad spend. Each teardown builds a natural 2x to 4x bundle to push AOV (average order value) above $24.99 alongside a filmable visual or ASMR hook built for TikTok Organic.",
      radarHeading: "Don't source yesterday's winners.",
      radarBody:
        "Every Friday, receive one crisp 3-minute email featuring 3 lightweight Chinese novelty picks with USD landed estimates, shipping flags, and 3-second TikTok opening scripts.",
      previewHeader: "FRIDAY DISPATCH PREVIEW",
      previewReadTime: "3-MIN READ",
      nextUntappedPick: "Next untapped Friday pick",
      under200gLabel: "Under 200g",
    },
    directory: {
      ofLiveDrops: "live drops",
      showingOfLiveDrops: "Showing {shown} of {total} live drops",
      reset: "Reset",
      filterAndSort: "Filter & Sort",
      untappedShortNote:
        "Untapped = near-zero Western ads · Older IDs retired once ads saturate.",
      untappedDesktopNote: "· Untapped = near-zero Western ads",
      retiredDesktopNote: "· Older IDs retired once Western ads saturate",
      searchPlaceholder: "Search #014 or keyword...",
      searchAria: "Search drops by Drop ID or keyword",
      clearSearchAria: "Clear search query",
      sortAria: "Sort drops",
      allDrops: "All Drops",
      exactMatch: "Exact ID match:",
      pressEnter: "(press Enter)",
      openTeardown: "Open teardown",
      noMatchesQuery: 'No vetted drops match "{query}".',
      noMatchesCat: "No live drops in {cat} yet.",
      noMatchesHint:
        "Clear your filter or jump straight into one of the active teardowns below.",
      resetFilters: "Reset filters",
      under5Landed: "Under $5 Landed",
      twentyPlusProfit: "$20+ Bundle Profit",
      smallMagnet: "Small Magnet",
      landed: "Landed",
      bundle: "Bundle",
      margin: "Margin",
      readTeardownCta: "Read Teardown & Source Links",
    },
    weightGauge: {
      single: "single",
      cap: "/ 200g cap",
      over200gBundle: "Over 200g bundle",
      max: "200g max",
    },
    saturation: {
      prefix: "Western Saturation:",
      whatMeansPrefix: 'What "',
      whatMeansSuffix: '" means',
      closeAria: "Close saturation explanation",
    },
    newsletter: {
      emptyError:
        "Enter your email address first (for example, you@store.com).",
      invalidError:
        "Enter a valid email address with @ and a domain (e.g. you@store.com).",
      genericError: "Unable to subscribe right now. Please try again.",
      networkError:
        "Network error. Please check your connection and try again.",
      successHeading: "You're on the Friday list.",
      defaultSuccess: "You're subscribed to the Friday Radar.",
      browseLive: "Browse live teardowns",
      addAnother: "Add another email",
      placeholder: "you@store.com",
      ariaLabel: "Email address for Friday Weekly Radar",
      joining: "Joining...",
      submitCta: "Send Friday Radar",
      helper:
        "100% free sourcing intel. Zero course pitches, unsubscribe in one click.",
    },
    dropPage: {
      allVettedDrops: "All Vetted Drops",
      dropLabel: "Drop",
      verifiedRealPhoto: "Verified supplier product photograph",
      studioRenderNote:
        "Studio reference render grounded on product specs (verify exact mold on supplier listing)",
      verifiedDate: "Verified",
      landed: "Landed",
      target: "Target",
      margin: "Margin",
      chinaSignalTitle: "China Trend Signal",
      bundleHackTitle: "Bundle Merchandising Angle",
      logisticsTitle: "Air-Packet Logistics & IP Check",
      battery: "Battery",
      noBattery: "No battery",
      liquid: "Liquid",
      dry: "Dry",
      magnet: "Magnet",
      smallFlagged: "Small (Flagged)",
      noMagnet: "No magnet",
      magnetWarningLead: "Magnetic Shipping Line Required:",
      magnetWarningBody:
        "Instruct your fulfillment agent to route orders through a magnetic small-packet line (typically +$0.30 to $0.60/order) for smooth air-cargo clearance.",
      unitEconomicsTitle: "Unit Economics (USD)",
      grossBadge: "Gross",
      estSourcingCost: "Est. Sourcing Cost (1 unit)",
      estAirPacketShip: "Est. Air-Packet Shipping",
      singleLandedCost: "Single-Unit Landed Cost",
      bundleLanded: "Bundle Landed",
      recommendedRetail: "Recommended Bundle Retail",
      estBundleProfit: "Est. Bundle Gross Profit",
      bundleSavingsPrefix: "saves",
      bundleCombinedLabel: "combined",
      bundleMultiPackNote: "Multi-pack supplier rate + 1 combined air packet",
      excludesFeesNote:
        "Excludes payment fees (~${fee}) and paid ad CPA (cost per acquisition). Built to test on TikTok Organic first.",
      nextVettedDrop: "Next Vetted Drop on the Radar",
      moreVettedDrops: "More Vetted Under-200g Drops",
      viewAll: "View all →",
      bundleMarginLabel: "Bundle Margin",
      inspectTeardown: "Inspect Teardown",
      bottomRadarTitle: "Get 3 fresh under-200g teardowns every Friday.",
      bottomRadarSubtitle:
        "USD landed estimates, compliance checks, and filmable 3-second TikTok hooks.",
    },
    affiliateBox: {
      headingPrefix: "Source & Test Drop",
      subtitle:
        "Get exact factory quotes via CJ Sourcing or order 1–2 similar samples to film.",
      cjDirectTitle: "Source Similar Match on CJdropshipping",
      cjDirectSub: "Verified affiliate match · No MOQ · Custom bundles",
      cjPortalTitle: "Source or Request Quote on CJdropshipping",
      cjPortalSub:
        "Post photo via CJ Sourcing · Free 1688 factory quote · No MOQ",
      aeSimilarTitle: "Order 1–2 Similar Samples on AliExpress",
      aeSimilarSub: "Curated closest sample match · Fast delivery to film hooks",
      aePortalTitle: "Find 1–2 Similar Samples on AliExpress",
      aePortalSub: "Order quick test samples · Film organic TikTok hooks",
      toolkitToggle: "Store, Spy & US Fulfillment Toolkit",
      platformTools: "Platform Tools",
      toolkitIntro:
        "Platform links open each partner's main portal so you can verify ads, automate listings, or compare US shipping.",
      mineaTitle: "Verify Western Ads on Dropship.io",
      mineaSub: "Platform portal · Store sales & ad spy check",
      autodsTitle: "Automate Sync with AutoDS",
      autodsSub: "Platform portal · Price & stock automation",
      zendropTitle: "Compare US Fulfillment on Zendrop",
      zendropSub: "Platform portal · Alternative US supplier",
      noStoreYet: "No store yet?",
      shopifyCta: "Start on Shopify for $1/month",
      shopifySuffix: "and launch a 3-product bundle test this weekend.",
      disclosureText:
        "Affiliate links help keep Under200g free at no extra cost to you.",
      ftcDisclosure: "FTC Disclosure",
      mobileCjCta: "Source on CJ",
      mobileProfit: "profit",
      copyHook: "Copy Hook",
      copied: "Copied",
      viewHook: "View Hook",
    },
    storyboard: {
      title: "3-Second TikTok Storyboard",
      copyHookScript: "Copy Hook Script",
      copiedScript: "Copied Script",
      selectToCopy: "Select text to copy",
      beat1: "Beat 1 · 0–3s Shot & Audio Cue",
      beat2: "Beat 2 · On-Screen Text Overlay",
      copyOverlay: "Copy Overlay",
      copied: "Copied",
      selectText: "Select text",
      beatProtocolPrefix: "Test protocol:",
      beatProtocolBody:
        "Order 1–2 samples first and film 3 raw handheld takes using natural light and crisp product motion or sound before spending a dollar on paid ads.",
    },
    copyShortLink: {
      copy: "Copy",
      copied: "Copied",
      failed: "Copy failed",
    },
    stack: {
      title: "The lean under-200g sourcing stack.",
      subtitle:
        "You do not need 15 subscriptions to test lightweight Chinese novelties. Below is the exact 3-stage workflow for sourcing, verifying competition, and fulfilling high-margin bundles.",
      disclosureLead:
        "Reader-supported: outbound partner buttons below use affiliate links at no extra cost to you.",
      ftcDisclosure: "FTC Disclosure",
      starterHeading: "Starting from scratch? Only open 2 accounts this week.",
      starterBody:
        "Pair CJdropshipping (free to join) with Shopify ($1/month starter) to test your first 3 organic bundles. Add Dropship.io and AutoDS once a hook gains views.",
      openCjFree: "Open CJ Free",
      shopifyMo: "Shopify $1/mo",
      optionalPrefix: "Optional ·",
      whatToCheck: "What to check before scaling",
      readyHeading: "Ready to source your first under-200g test?",
      readyBody:
        "Pick a live teardown with reconciled USD landed costs and copy-ready 3-second TikTok hooks.",
      browseDrops: "Browse Fresh Drops",
      stages: [
        {
          stageLabel: "Stage 1 · Source & Sample",
          heading:
            "Get factory quotes, custom multi-packs, and fast test samples.",
          subtitle:
            "Start with CJdropshipping for zero-MOQ bundles and AliExpress when you want 1–2 rapid similar samples to film organic TikTok hooks.",
        },
        {
          stageLabel: "Stage 2 · Validate Competition",
          heading:
            "Confirm Western ad saturation before committing ad spend.",
          subtitle:
            "Double-check TikTok and Meta ad activity so you enter while ad CPMs (cost per 1,000 views) are still cheap.",
        },
        {
          stageLabel: "Stage 3 · Storefront & Automation",
          heading: "Launch a bundle-first store and automate supplier sync.",
          subtitle:
            "Use Shopify to spin up a high-AOV bundle page in a weekend; layer in AutoDS once order volume justifies automated stock sync.",
        },
      ],
      tools: {
        cjdropshipping: {
          pricingNote: "Free to join · Pay per order",
          bestFor:
            "Custom 2x–3x bundles, zero MOQ testing, and dedicated lightweight air lines (including small-magnet lines).",
          ctaLabel: "Open CJdropshipping (No MOQ)",
          recommendedBadge: "Core Sourcing",
          highlights: [
            "Direct China factory sourcing requests by photo or SKU",
            "Custom bundle kitting & branded poly mailers without high MOQs",
            "Dedicated lightweight small-packet lines for <200g non-battery items",
          ],
        },
        zendrop: {
          pricingNote: "Free starter plan · Paid scaling tiers",
          bestFor:
            "Sellers prioritizing cleaner US shipping times, automated fulfillment, and simple dashboard UX.",
          ctaLabel: "Check Shipping on Zendrop",
          recommendedBadge: "US Backup",
          highlights: [
            "Streamlined Shopify integration with automated order sync",
            "US-focused shipping options for validated winners",
            "Custom thank-you cards and bundle branding options",
          ],
        },
        autods: {
          pricingNote: "Low-cost starter trial",
          bestFor:
            "Testing multiple micro-novelty angles fast without manually updating stock or supplier prices.",
          ctaLabel: "Automate Imports with AutoDS",
          recommendedBadge: "Speed Layer",
          highlights: [
            "1-click product import to Shopify, eBay, and TikTok stores",
            "24/7 price & inventory monitoring to avoid out-of-stock refunds",
            "Automatic order processing and tracking number sync",
          ],
        },
        minea: {
          pricingNote: "Free 7-day trial · Pro plans",
          bestFor:
            "Double-checking whether Western Shopify stores have started scaling paid ads and daily revenue on a China-trending item.",
          ctaLabel: "Verify Competition on Dropship.io",
          recommendedBadge: "Validation",
          highlights: [
            "Track live Western Shopify store revenue and active ad volume",
            "Verify if a product is truly Untapped before ordering samples",
            "Inspect competitor bundle pricing and landing page hooks",
          ],
        },
        shopify: {
          pricingNote: "$1/month starter promo",
          bestFor:
            "Spinning up a clean, high-converting bundle storefront in a single weekend.",
          ctaLabel: "Start on Shopify ($1/mo)",
          recommendedBadge: "Storefront",
          highlights: [
            "Native bundle apps to push AOV from $9.99 to $24.99+",
            "Fast mobile checkout built for TikTok & Reels bio traffic",
            "Direct 1-click integrations with CJdropshipping, Zendrop, and AutoDS",
          ],
        },
        aliexpress: {
          pricingNote: "Pay per sample · No MOQ",
          bestFor:
            "Ordering 1–2 quick similar samples to film your own 3-second TikTok Organic ASMR hooks before bulk scaling.",
          ctaLabel: "Browse Samples on AliExpress",
          recommendedBadge: "Fast Samples",
          highlights: [
            "Fastest way to order 1–2 test samples for organic filming",
            "Easy variant/color comparison across multiple factories",
            "Useful pricing benchmark alongside CJdropshipping quotes",
          ],
        },
      },
    },
    about: {
      title:
        "Supply chain intelligence from China's novelty channels, without the guru hype.",
      p1: "Most Western dropshipping tools look backward. By the time a gadget ranks on ad spy libraries, hundreds of copycat stores are bidding up the same ad CPMs (cost per 1,000 views) on bloated, fragile, or battery-heavy items that trigger customs delays and chargebacks.",
      p2Prefix: "closes that 2 to 4 month information gap. We track China's fastest novelty discovery channels (Douyin, Xiaohongshu, and factory-direct molding runs) and filter every product through a strict air-packet logistics baseline before publishing a single teardown.",
      p2Suffix: "",
      standardHeading: "Our Non-Negotiable Curation Standard",
      standards: [
        {
          lead: "Strictly Under 200g Per Unit:",
          body: "Engineered for fast, predictable small-packet air lines and affordable 2x to 4x bundles.",
        },
        {
          lead: "Battery-Free & Zero Liquid:",
          body: "Eliminating dangerous-goods surcharges, leaks, and safety refunds. Small magnets are explicitly flagged upfront so you pick the right shipping line.",
        },
        {
          lead: "Bundle Math First:",
          body: "We never pitch $9.99 margin traps. Every teardown maps how to pair 2 to 4 units into a $24.99 to $29.99+ offer with $15+ gross margin.",
        },
        {
          lead: "Organic-First Video Hooks:",
          body: "Every drop includes a copy-ready 3-second visual or ASMR hook you can film and test on TikTok Organic before spending on ads.",
        },
        {
          lead: "Retired When Saturated:",
          body: "Older numbered drops are retired and archived from the public radar once Western paid ads crowd the margin window, keeping the active feed focused on live untapped picks.",
        },
      ],
      freeHeading: "How Under200g Stays 100% Free",
      freeBodyPrefix:
        "We do not sell inventory, operate warehouses, or pitch $997 dropshipping courses. Under200g is an independent B2B research publication supported by affiliate partnerships with fulfillment agents and ecommerce software platforms (CJdropshipping, Zendrop, AutoDS, Dropship.io, Shopify, and AliExpress). Read our full",
      ftcDisclosure: "FTC Affiliate Disclosure",
      browseDrops: "Browse Fresh Drops",
      exploreStack: "Explore the Sourcing Stack",
    },
    legal: {
      lastUpdated: "Last updated: December 2026",
      seeAlso: "See also:",
      disclosureTitle: "FTC Affiliate Disclosure",
      summaryLabel: "Summary",
      disclosureSections: [
        {
          title: "1. Material Connection Notice",
          paragraphs: [
            "In accordance with U.S. Federal Trade Commission (FTC) 16 CFR Part 255 Guidelines Concerning the Use of Endorsements and Testimonials in Advertising, please assume that outbound links on Under200g (particularly links routed through /go/*) are affiliate links.",
            "Our affiliate partners include third-party fulfillment platforms, sourcing marketplaces, and ecommerce software providers such as CJdropshipping, Zendrop, AutoDS, Dropship.io, Shopify, and AliExpress.",
          ],
        },
        {
          title: "2. Zero Extra Cost to You",
          paragraphs: [
            "Clicking an affiliate link and signing up for a software trial or placing a fulfillment order never increases your price. In some cases, partner links provide introductory starter promos negotiated directly with the platform.",
          ],
        },
        {
          title: "3. Editorial Independence",
          paragraphs: [
            "We select micro-novelty products strictly on supply chain criteria (single-unit weight under 200g, zero battery, zero liquid, China-to-West trend timing, and bundle economics). Affiliate partnerships do not influence coverage, and no supplier can pay to be featured in our Fresh Drops directory.",
          ],
        },
        {
          title: "4. No Fulfillment or Agency Relationship",
          paragraphs: [
            "Under200g provides independent product research and supply chain intelligence only. We do not sell, store, ship, or handle physical inventory. All purchases, fulfillment, customs clearance, and intellectual property checks are solely between you and the third-party supplier or platform.",
          ],
        },
      ],
      privacyTitle: "Privacy Policy",
      privacyIntro:
        "Under200g is an informational publication and does not offer user accounts, shopping carts, or payment checkouts. We collect only two limited categories of data:",
      privacyList: [
        {
          lead: "Email Address (Voluntary):",
          body: "Collected only if you explicitly subscribe to our free Friday Weekly Radar newsletter.",
        },
        {
          lead: "Aggregated Usage Analytics:",
          body: "When Google Analytics 4 (GA4) is enabled, anonymized page views and outbound affiliate link clicks (product slug and partner name) help us understand which teardowns are most useful.",
        },
      ],
      privacySections: [
        {
          title: "2. How We Use Your Email",
          body: "Your email is used solely to deliver the Friday Weekly Radar newsletter and occasional sourcing updates via our third-party email provider (such as Beehiiv). We never sell, rent, or trade subscriber lists. Every email includes a 1-click unsubscribe link.",
        },
        {
          title: "3. Third-Party Links & Cookies",
          body: "When you click an outbound link via /go/*, you leave Under200g and visit a third-party supplier or software platform governed by its own privacy policy and affiliate cookie rules.",
        },
        {
          title: "4. Your Rights (GDPR / CCPA)",
          body: "Depending on your jurisdiction (including the EEA, UK, and California), you may request access to, correction of, or deletion of your newsletter subscription record at any time via the unsubscribe link in any email or by contacting us.",
        },
      ],
      termsTitle: "Terms of Use & No-Fulfillment Disclaimer",
      noFulfillmentNotice: "No-Fulfillment Notice",
      termsSections: [
        {
          title: "1. Informational Purpose Only",
          body: "All product teardowns, USD cost estimates, shipping weights, bundle pricing math, and TikTok script ideas published on Under200g are for general B2B informational and educational purposes only. Actual factory pricing, freight surcharges, exchange rates, and ad CPMs fluctuate daily and vary by supplier and destination market.",
        },
        {
          title: "2. No Guarantee of Profit or Compliance",
          body: "Estimated gross margins exclude paid advertising spend, payment processor fees, sales tax/VAT, returns, and store overhead. Nothing on this site constitutes financial, legal, customs, or business advice.",
        },
        {
          title: "3. Intellectual Property & Product Safety Verification",
          body: "While we screen products for obvious brand trademarks and basic shipping constraints, you are solely responsible for independent patent, trademark, copyright, product safety, and destination import compliance checks before importing, listing, or advertising any product.",
        },
        {
          title: "4. Third-Party Transactions",
          body: "Under200g is not a party to any transaction between you and third-party sourcing platforms, factories, shipping carriers, or software vendors. We assume zero liability for supplier disputes, defective stock, customs seizures, lost parcels, or ad account suspensions.",
        },
      ],
    },
    notFound: {
      title: "That drop isn't on the radar yet.",
      bodyPrefix: "Double-check the Drop #ID (for example",
      bodySuffix: ") or browse all currently vetted under-200g teardowns.",
      browseDrops: "Browse Fresh Drops",
      viewStack: "View Sourcing Stack",
    },
  },

  es: {
    skipToMain: "Saltar al contenido principal",
    header: {
      brandSubtitle: "Radar Aéreo <200g",
      freshDrops: "Nuevos Drops",
      sourcingStack: "Herramientas",
      methodology: "Metodología",
      searchDrops: "Buscar drops",
      fridayRadar: "Radar del Viernes",
      latestDrop: "Último Drop",
      getFreeFridayRadar: "Recibir el Radar del Viernes",
      openMenu: "Abrir menú de navegación",
      closeMenu: "Cerrar menú de navegación",
      siteNavigation: "Navegación del sitio",
      languageLabel: "Cambiar idioma del sitio",
    },
    quickSearch: {
      dialogLabel: "Buscar drops de Under200g",
      placeholder: "Buscar #014 o palabra clave...",
      clear: "Limpiar",
      close: "Cerrar buscador",
      noMatchesPrefix: "Ningún drop verificado coincide con",
      tryDropId: "Prueba un ID activo como",
      or: "o",
      clearSearch: "limpia tu búsqueda",
      landed: "Puesto",
      margin: "Margen",
      arrowsHint: "Usa ↑ ↓ y Enter para abrir",
      escHint: "Esc para cerrar",
    },
    footer: {
      summary:
        "Inteligencia independiente de cadena de suministro China–Occidente para dropshippers. Cada drop está validado bajo 200g, sin baterías, envío seco y diseñado para paquetes de alto margen.",
      tagline: "Inteligencia pura · Cero inventario · Financiado por afiliados",
      radarHeading: "Radar",
      freshDropsDirectory: "Directorio de Drops",
      sourcingStack: "Stack de Sourcing",
      fridayWeeklyRadar: "Radar Semanal del Viernes",
      methodologyAbout: "Metodología y Acerca de",
      complianceHeading: "Cumplimiento y Políticas",
      ftcDisclosure: "Divulgación de Afiliados FTC",
      privacyPolicy: "Política de Privacidad",
      termsOfUse: "Términos de Uso y Aviso de No-Cumplimiento",
      affiliateDisclosureTitle: "Divulgación de Afiliados",
      affiliateShort:
        "Under200g se financia con el apoyo de lectores. Algunos enlaces de este sitio (incluidos agentes de sourcing, proveedores y software ecommerce) son enlaces de afiliados. Si te registras o compras a través de ellos, podemos ganar una comisión sin costo extra para ti.",
      readFullDisclosure: "Leer divulgación completa",
      noFulfillmentTitle: "Aviso de No-Fulfillment",
      noFulfillment:
        "Under200g ofrece únicamente investigación independiente de productos e inteligencia de suministro. No vendemos, almacenamos ni enviamos inventario físico. Toda compra, envío, aduana y revisión de propiedad intelectual ocurre únicamente entre tú y el proveedor o plataforma externa.",
      allRightsReserved: "Todos los derechos reservados.",
      directLinkPrefix: "Enlace corto directo:",
    },
    home: {
      heroTitle:
        "Detecta micro-gadgets virales de China antes de que saturen Occidente.",
      heroSubtitle:
        "Cada análisis está pre-validado bajo 200g desde Douyin, Xiaohongshu y fábricas directas, con costos reales en USD, packs sobre $24.99 y ganchos virales de 3 segundos para TikTok.",
      baselineAria: "Estándar obligatorio de curación Under200g",
      under200gSingle: "<200g por unidad",
      batteryFree: "Sin batería",
      zeroLiquid: "Cero líquido",
      bundleRetail: "Packs desde $24.99",
      viralHook: "Gancho viral 3s",
      inspectDrop: "Ver último Drop",
      sourcingStackCta: "Stack de Sourcing",
      envelopeHeader: "PAQUETE AÉREO · 0–200G",
      latestOf: "ÚLTIMOS 3 DE",
      liveDropsCount: "DROPS ACTIVOS",
      avgSingleLanded: "Costo puesto prom.",
      avgBundleProfit: "Ganancia pack prom.",
      vettingHeading:
        "Por qué cada selección pasa aduana rápido y evita la trampa de $9.99.",
      pillar1Title: "Adelantado a las herramientas Ad Spy",
      pillar1Body:
        "Cuando un gadget aparece en herramientas Ad Spy occidentales, los CPM ya están saturados. Monitoreamos tendencias emergentes en Douyin, Xiaohongshu y fábricas mientras la competencia sigue baja.",
      pillar2Title: "Envío aéreo ligero y sin dolores de cabeza",
      pillar2Body:
        "Cada selección cumple reglas estrictas de paquetería aérea: cero baterías, cero líquidos, cero vidrio frágil y alertas tempranas para imanes pequeños.",
      pillar3Title: "Diseñado para packs y alcance orgánico",
      pillar3Body:
        "Vender una pieza barata quema tu presupuesto publicitario. Cada análisis diseña un pack natural 2x–4x para superar los $24.99 de ticket promedio junto con un gancho filmable para TikTok orgánico.",
      radarHeading: "No busques los ganadores de ayer.",
      radarBody:
        "Cada viernes recibe un correo breve de 3 minutos con 3 novedades ligeras de China, costos estimados en USD, alertas de envío y guiones de apertura de 3 segundos para TikTok.",
      previewHeader: "VISTA PREVIA DEL VIERNES",
      previewReadTime: "LECTURA 3 MIN",
      nextUntappedPick: "Próximo hallazgo sin explotar",
      under200gLabel: "Bajo 200g",
    },
    directory: {
      ofLiveDrops: "drops activos",
      showingOfLiveDrops: "Mostrando {shown} de {total} drops activos",
      reset: "Reiniciar",
      filterAndSort: "Filtrar y ordenar",
      untappedShortNote:
        "Sin explotar = casi cero anuncios en Occidente · IDs saturados se retiran.",
      untappedDesktopNote: "· Sin explotar = casi cero anuncios en Occidente",
      retiredDesktopNote: "· Los IDs antiguos se retiran al saturarse",
      searchPlaceholder: "Buscar #014 o palabra clave...",
      searchAria: "Buscar drops por ID o palabra clave",
      clearSearchAria: "Limpiar búsqueda",
      sortAria: "Ordenar drops",
      allDrops: "Todos",
      exactMatch: "Coincidencia exacta:",
      pressEnter: "(pulsa Enter)",
      openTeardown: "Abrir análisis",
      noMatchesQuery: 'Ningún drop coincide con "{query}".',
      noMatchesCat: "Aún no hay drops activos en {cat}.",
      noMatchesHint:
        "Limpia el filtro o abre directamente uno de los análisis activos abajo.",
      resetFilters: "Reiniciar filtros",
      under5Landed: "Bajo $5 puesto",
      twentyPlusProfit: "+$20 margen pack",
      smallMagnet: "Imán pequeño",
      landed: "Puesto",
      bundle: "Pack",
      margin: "Margen",
      readTeardownCta: "Ver Análisis y Enlaces de Sourcing",
    },
    weightGauge: {
      single: "unidad",
      cap: "/ tope 200g",
      over200gBundle: "Pack >200g",
      max: "200g máx",
    },
    saturation: {
      prefix: "Saturación Occidental:",
      whatMeansPrefix: 'Qué significa "',
      whatMeansSuffix: '"',
      closeAria: "Cerrar explicación de saturación",
    },
    newsletter: {
      emptyError:
        "Ingresa tu correo electrónico primero (por ejemplo, tu@tienda.com).",
      invalidError:
        "Ingresa un correo válido con @ y dominio (ej. tu@tienda.com).",
      genericError: "No se pudo suscribir ahora. Intenta de nuevo.",
      networkError: "Error de red. Revisa tu conexión e intenta de nuevo.",
      successHeading: "Ya estás en la lista del viernes.",
      defaultSuccess: "Te suscribiste al Radar del Viernes.",
      browseLive: "Ver análisis activos",
      addAnother: "Agregar otro correo",
      placeholder: "tu@tienda.com",
      ariaLabel: "Correo para el Radar Semanal del Viernes",
      joining: "Enviando...",
      submitCta: "Recibir Radar",
      helper:
        "Inteligencia 100% gratis. Cero venta de cursos, baja en 1 clic.",
    },
    dropPage: {
      allVettedDrops: "Todos los Drops",
      dropLabel: "Drop",
      verifiedRealPhoto: "Fotografía real verificada del proveedor",
      studioRenderNote:
        "Render de estudio basado en ficha técnica real (verifica el molde exacto con el proveedor)",
      verifiedDate: "Verificado",
      landed: "Puesto",
      target: "Objetivo",
      margin: "Margen",
      chinaSignalTitle: "Señal de Tendencia en China",
      bundleHackTitle: "Estrategia de Venta en Pack",
      logisticsTitle: "Logística Aérea y Revisión IP",
      battery: "Batería",
      noBattery: "Sin batería",
      liquid: "Líquido",
      dry: "Seco",
      magnet: "Imán",
      smallFlagged: "Pequeño (Avisado)",
      noMagnet: "Sin imán",
      magnetWarningLead: "Requiere línea aérea magnética:",
      magnetWarningBody:
        "Indica a tu agente que envíe mediante línea de paquetería pequeña magnética (aprox. +$0.30 a $0.60/pedido) para un despacho aduanero sin trabas.",
      unitEconomicsTitle: "Economía Unitaria (USD)",
      grossBadge: "Bruto",
      estSourcingCost: "Costo fábrica est. (1 ud.)",
      estAirPacketShip: "Envío aéreo est.",
      singleLandedCost: "Costo puesto unitario",
      bundleLanded: "Costo puesto pack",
      recommendedRetail: "Precio pack recomendado",
      estBundleProfit: "Ganancia bruta est. pack",
      bundleSavingsPrefix: "ahorra",
      bundleCombinedLabel: "combinado",
      bundleMultiPackNote:
        "Tarifa multipack de proveedor + 1 paquete aéreo combinado",
      excludesFeesNote:
        "Excluye comisiones de pasarela (~${fee}) y CPA de anuncios pagos. Pensado para probar primero en TikTok orgánico.",
      nextVettedDrop: "Siguiente Drop Verificado en el Radar",
      moreVettedDrops: "Más Drops Verificados Bajo 200g",
      viewAll: "Ver todos →",
      bundleMarginLabel: "Margen Pack",
      inspectTeardown: "Ver Análisis",
      bottomRadarTitle: "Recibe 3 nuevos análisis bajo 200g cada viernes.",
      bottomRadarSubtitle:
        "Costos puestos en USD, revisiones de envío y ganchos filmables de 3 segundos para TikTok.",
    },
    affiliateBox: {
      headingPrefix: "Cotizar y Probar Drop",
      subtitle:
        "Pide cotización de fábrica en CJ o compra 1–2 muestras similares para grabar.",
      cjDirectTitle: "Cotizar Modelo Similar en CJdropshipping",
      cjDirectSub: "Enlace verificado · Sin pedido mínimo · Packs a medida",
      cjPortalTitle: "Cotizar o Pedir Sourcing en CJdropshipping",
      cjPortalSub:
        "Sube la foto en CJ Sourcing · Cotización 1688 gratis · Sin MOQ",
      aeSimilarTitle: "Pedir 1–2 Muestras Similares en AliExpress",
      aeSimilarSub: "Modelo similar verificado · Envío rápido para grabar",
      aePortalTitle: "Buscar 1–2 Muestras Similares en AliExpress",
      aePortalSub: "Compra muestras rápidas · Graba ganchos orgánicos",
      toolkitToggle: "Kit de Tienda, Espía y Envío EE.UU.",
      platformTools: "Herramientas",
      toolkitIntro:
        "Los enlaces abren el portal principal de cada plataforma para verificar anuncios, automatizar o comparar envíos a EE.UU.",
      mineaTitle: "Verificar Competencia en Dropship.io",
      mineaSub: "Portal oficial · Ventas de tiendas y anuncios",
      autodsTitle: "Automatizar con AutoDS",
      autodsSub: "Portal oficial · Precio y stock automático",
      zendropTitle: "Comparar Envíos EE.UU. en Zendrop",
      zendropSub: "Portal oficial · Proveedor alternativo EE.UU.",
      noStoreYet: "¿Aún sin tienda?",
      shopifyCta: "Empieza en Shopify por $1/mes",
      shopifySuffix: "y lanza una prueba de 3 packs este fin de semana.",
      disclosureText:
        "Los enlaces de afiliado mantienen Under200g gratis sin costo extra para ti.",
      ftcDisclosure: "Divulgación FTC",
      mobileCjCta: "Cotizar en CJ",
      mobileProfit: "margen",
      copyHook: "Copiar Gancho",
      copied: "Copiado",
      viewHook: "Ver Gancho",
    },
    storyboard: {
      title: "Guion Visual TikTok de 3 Segundos",
      copyHookScript: "Copiar Guion",
      copiedScript: "Guion Copiado",
      selectToCopy: "Selecciona para copiar",
      beat1: "Toma 1 · 0–3s Plano y Audio",
      beat2: "Toma 2 · Texto en Pantalla",
      copyOverlay: "Copiar Texto",
      copied: "Copiado",
      selectText: "Seleccionar texto",
      beatProtocolPrefix: "Protocolo de prueba:",
      beatProtocolBody:
        "Pide 1–2 muestras primero y graba 3 tomas naturales con luz de día y sonido nítido del producto antes de invertir un dólar en anuncios pagos.",
    },
    copyShortLink: {
      copy: "Copiar",
      copied: "Copiado",
      failed: "Error al copiar",
    },
    stack: {
      title: "El stack ligero de sourcing bajo 200g.",
      subtitle:
        "No necesitas 15 suscripciones para probar novedades ligeras de China. Aquí tienes el flujo exacto en 3 etapas para cotizar, validar competencia y enviar packs rentables.",
      disclosureLead:
        "Financiado por lectores: los botones de socios abajo usan enlaces de afiliado sin costo extra para ti.",
      ftcDisclosure: "Divulgación FTC",
      starterHeading:
        "¿Empiezas desde cero? Abre solo 2 cuentas esta semana.",
      starterBody:
        "Combina CJdropshipping (registro gratis) con Shopify ($1/mes inicial) para probar tus primeros 3 packs orgánicos. Suma Dropship.io y AutoDS cuando un video despegue.",
      openCjFree: "Abrir CJ Gratis",
      shopifyMo: "Shopify $1/mes",
      optionalPrefix: "Opcional ·",
      whatToCheck: "Qué revisar antes de escalar",
      readyHeading: "¿Listo para probar tu primer producto bajo 200g?",
      readyBody:
        "Elige un análisis activo con costos puestos en USD y ganchos de 3 segundos listos para copiar.",
      browseDrops: "Explorar Drops Activos",
      stages: [
        {
          stageLabel: "Etapa 1 · Cotizar y Muestras",
          heading:
            "Obtén precios de fábrica, multipacks a medida y muestras rápidas.",
          subtitle:
            "Usa CJdropshipping para packs sin MOQ y AliExpress cuando necesites 1–2 muestras similares rápido para grabar en TikTok.",
        },
        {
          stageLabel: "Etapa 2 · Validar Competencia",
          heading:
            "Confirma la saturación publicitaria antes de invertir en pauta.",
          subtitle:
            "Verifica la actividad en TikTok y Meta para entrar mientras los CPM siguen económicos.",
        },
        {
          stageLabel: "Etapa 3 · Tienda y Automatización",
          heading:
            "Lanza una tienda enfocada en packs y automatiza inventario.",
          subtitle:
            "Usa Shopify para crear una página de packs de alto AOV en un fin de semana; agrega AutoDS al escalar pedidos.",
        },
      ],
      tools: {
        cjdropshipping: {
          pricingNote: "Registro gratis · Pago por pedido",
          bestFor:
            "Packs 2x–3x personalizados, pruebas sin mínimo y líneas aéreas ligeras (incluso magnéticas).",
          ctaLabel: "Abrir CJdropshipping (Sin MOQ)",
          recommendedBadge: "Sourcing Base",
          highlights: [
            "Solicitudes directas a fábrica en China por foto o SKU",
            "Armado de packs y bolsas personalizadas sin mínimos altos",
            "Líneas aéreas ligeras dedicadas para artículos <200g sin batería",
          ],
        },
        zendrop: {
          pricingNote: "Plan inicial gratis · Planes de escala",
          bestFor:
            "Vendedores que priorizan tiempos limpios hacia EE.UU., cumplimiento automático y panel simple.",
          ctaLabel: "Ver Envíos en Zendrop",
          recommendedBadge: "Respaldo EE.UU.",
          highlights: [
            "Integración directa con Shopify y sincronización automática",
            "Opciones de envío optimizadas a EE.UU. para ganadores validados",
            "Tarjetas de agradecimiento y branding de packs",
          ],
        },
        autods: {
          pricingNote: "Prueba inicial económica",
          bestFor:
            "Probar varios ángulos de novedades rápido sin actualizar precios ni stock a mano.",
          ctaLabel: "Automatizar con AutoDS",
          recommendedBadge: "Velocidad",
          highlights: [
            "Importación en 1 clic a Shopify, eBay y TikTok Shop",
            "Monitoreo 24/7 de precio y stock para evitar reembolsos",
            "Procesamiento automático de pedidos y números de guía",
          ],
        },
        minea: {
          pricingNote: "Prueba gratis 7 días · Planes Pro",
          bestFor:
            "Confirmar si tiendas Shopify occidentales ya escalan ventas y anuncios pagos en un producto tendencia de China.",
          ctaLabel: "Validar Competencia en Dropship.io",
          recommendedBadge: "Validación",
          highlights: [
            "Rastrea ingresos estimados de tiendas Shopify y anuncios activos",
            "Confirma si el producto sigue sin explotar antes de pedir muestras",
            "Analiza precios de packs y ganchos de la competencia",
          ],
        },
        shopify: {
          pricingNote: "Promo inicial $1/mes",
          bestFor:
            "Montar una tienda limpia de packs de alta conversión en un solo fin de semana.",
          ctaLabel: "Empezar en Shopify ($1/mes)",
          recommendedBadge: "Tienda",
          highlights: [
            "Apps nativas de packs para elevar el AOV de $9.99 a $24.99+",
            "Checkout móvil veloz ideal para tráfico de TikTok y Reels",
            "Integración en 1 clic con CJdropshipping, Zendrop y AutoDS",
          ],
        },
        aliexpress: {
          pricingNote: "Pago por muestra · Sin MOQ",
          bestFor:
            "Pedir 1–2 muestras similares rápido para grabar tus propios ganchos ASMR en TikTok orgánico.",
          ctaLabel: "Ver Muestras en AliExpress",
          recommendedBadge: "Muestras Rápidas",
          highlights: [
            "La vía más rápida para recibir 1–2 muestras y filmar",
            "Fácil comparación de variantes y colores entre fábricas",
            "Referencia útil de precios junto a cotizaciones de CJ",
          ],
        },
      },
    },
    about: {
      title:
        "Inteligencia de suministro desde los canales de novedades de China, sin humo de gurús.",
      p1: "La mayoría de herramientas de dropshipping miran hacia atrás. Cuando un producto aparece en bibliotecas Ad Spy, cientos de tiendas ya subieron los CPM compitiendo con artículos pesados, frágiles o con batería que generan retenciones y reembolsos.",
      p2Prefix: "cierra esa brecha de 2 a 4 meses. Seguimos los canales chinos más rápidos (Douyin, Xiaohongshu y tiradas directas de fábrica) y filtramos cada producto con estrictas reglas de paquetería aérea antes de publicarlo.",
      p2Suffix: "",
      standardHeading: "Nuestro Estándar Innegociable de Curación",
      standards: [
        {
          lead: "Estrictamente bajo 200g por unidad:",
          body: "Pensado para líneas aéreas económicas, predecibles y packs 2x–4x rentables.",
        },
        {
          lead: "Sin baterías y cero líquidos:",
          body: "Elimina recargos de mercancía peligrosa, fugas y reclamos. Los imanes pequeños siempre se advierten por adelantado.",
        },
        {
          lead: "Matemática de packs primero:",
          body: "Nunca recomendamos trampas de $9.99. Cada análisis agrupa 2–4 unidades en ofertas de $24.99–$29.99+ con más de $15 de margen bruto.",
        },
        {
          lead: "Ganchos pensados para tráfico orgánico:",
          body: "Cada drop incluye un guion visual o ASMR de 3 segundos listo para grabar en TikTok orgánico antes de gastar en anuncios.",
        },
        {
          lead: "Retirado al saturarse:",
          body: "Los drops antiguos se archivan en cuanto la publicidad occidental satura el margen, manteniendo el radar limpio y vigente.",
        },
      ],
      freeHeading: "Cómo Under200g se mantiene 100% gratis",
      freeBodyPrefix:
        "No vendemos inventario, no operamos almacenes ni vendemos cursos de $997. Under200g es una publicación B2B independiente financiada mediante enlaces de afiliado con socios logísticos y de software (CJdropshipping, Zendrop, AutoDS, Dropship.io, Shopify y AliExpress). Lee nuestra",
      ftcDisclosure: "Divulgación de Afiliados FTC",
      browseDrops: "Explorar Drops Activos",
      exploreStack: "Ver Stack de Sourcing",
    },
    legal: {
      lastUpdated: "Última actualización: diciembre 2026",
      seeAlso: "Ver también:",
      disclosureTitle: "Divulgación de Afiliados FTC",
      summaryLabel: "Resumen",
      disclosureSections: [
        {
          title: "1. Aviso de Relación Material",
          paragraphs: [
            "Conforme a las directrices 16 CFR Parte 255 de la FTC de EE.UU., asume que los enlaces salientes en Under200g (en especial las rutas /go/*) son enlaces de afiliado.",
            "Nuestros socios incluyen plataformas de cumplimiento, mercados de abastecimiento y software ecommerce como CJdropshipping, Zendrop, AutoDS, Dropship.io, Shopify y AliExpress.",
          ],
        },
        {
          title: "2. Cero Costo Adicional para Ti",
          paragraphs: [
            "Usar un enlace de afiliado para registrarte o realizar pedidos nunca aumenta tu precio; en varios casos ofrece promociones iniciales negociadas.",
          ],
        },
        {
          title: "3. Independencia Editorial",
          paragraphs: [
            "Seleccionamos productos estrictamente por criterios logísticos (<200g, sin batería, sin líquido, ventaja temporal China–Occidente y margen en pack). Ningún proveedor puede pagar por aparecer.",
          ],
        },
        {
          title: "4. Sin Relación de Agencia ni Fulfillment",
          paragraphs: [
            "Under200g brinda únicamente investigación independiente. No vendemos ni despachamos inventario físico; toda transacción ocurre directamente con el proveedor externo.",
          ],
        },
      ],
      privacyTitle: "Política de Privacidad",
      privacyIntro:
        "Under200g es una publicación informativa sin cuentas de usuario, carritos ni cobros. Solo recopilamos dos categorías mínimas de datos:",
      privacyList: [
        {
          lead: "Correo Electrónico (Voluntario):",
          body: "Solo si te suscribes voluntariamente al boletín gratuito Radar Semanal del Viernes.",
        },
        {
          lead: "Analítica Agregada:",
          body: "Cuando Google Analytics 4 está activo, vistas anonimizadas y clics en enlaces salientes nos ayudan a medir qué análisis son más útiles.",
        },
      ],
      privacySections: [
        {
          title: "2. Uso de tu Correo",
          body: "Tu correo se usa únicamente para enviar el Radar del Viernes mediante nuestro proveedor de correo (como Beehiiv). Nunca vendemos ni alquilamos listas; cada correo incluye baja en 1 clic.",
        },
        {
          title: "3. Enlaces de Terceros y Cookies",
          body: "Al hacer clic en un enlace /go/* sales de Under200g hacia un proveedor o plataforma externa regida por sus propias políticas de privacidad y cookies.",
        },
        {
          title: "4. Tus Derechos (GDPR / CCPA)",
          body: "Puedes solicitar acceso, corrección o eliminación de tu suscripción en cualquier momento mediante el enlace de baja o escribiéndonos.",
        },
      ],
      termsTitle: "Términos de Uso y Aviso de No-Fulfillment",
      noFulfillmentNotice: "Aviso de No-Fulfillment",
      termsSections: [
        {
          title: "1. Solo Fines Informativos",
          body: "Todos los análisis, costos estimados en USD, pesos, matemáticas de packs y guiones de TikTok tienen fines informativos B2B. Precios de fábrica, fletes y CPM cambian a diario.",
        },
        {
          title: "2. Sin Garantía de Ganancia ni Cumplimiento",
          body: "Los márgenes brutos estimados excluyen gasto publicitario, comisiones de pago, impuestos/IVA y devoluciones. Nada aquí constituye asesoría financiera, legal o aduanera.",
        },
        {
          title: "3. Verificación de Propiedad Intelectual y Seguridad",
          body: "Aunque filtramos marcas obvias y riesgos básicos de envío, eres el único responsable de verificar patentes, marcas registradas y normativas de importación antes de vender o anunciar.",
        },
        {
          title: "4. Transacciones con Terceros",
          body: "Under200g no forma parte de ninguna transacción entre tú y proveedores, fábricas o paqueterías externas, y no asume responsabilidad por disputas o retenciones aduaneras.",
        },
      ],
    },
    notFound: {
      title: "Ese drop aún no aparece en el radar.",
      bodyPrefix: "Verifica el número de Drop (por ejemplo",
      bodySuffix: ") o explora todos los análisis activos bajo 200g.",
      browseDrops: "Explorar Drops Activos",
      viewStack: "Ver Stack de Sourcing",
    },
  },

  zh: {
    skipToMain: "跳至正文内容",
    header: {
      brandSubtitle: "轻小包选品雷达",
      freshDrops: "最新选品",
      sourcingStack: "选品工具栈",
      methodology: "选品方法论",
      searchDrops: "搜索选品",
      fridayRadar: "周五雷达周报",
      latestDrop: "最新一期",
      getFreeFridayRadar: "免费订阅周五雷达周报",
      openMenu: "打开导航菜单",
      closeMenu: "关闭导航菜单",
      siteNavigation: "站点导航",
      languageLabel: "切换网站语言",
    },
    quickSearch: {
      dialogLabel: "搜索 Under200g 选品",
      placeholder: "输入编号 #014 或产品关键词...",
      clear: "清空",
      close: "关闭搜索框",
      noMatchesPrefix: "未找到匹配的已审核选品：",
      tryDropId: "试试搜索上线编号",
      or: "或",
      clearSearch: "清空搜索条件",
      landed: "单件到手",
      margin: "套装毛利",
      arrowsHint: "方向键 ↑ ↓ 选择，Enter 打开",
      escHint: "Esc 关闭",
    },
    footer: {
      summary:
        "面向欧美跨境卖家与独立站 Dropshipper 的中国轻小新奇特选品情报。每款选品严格控制在 200g 以内、无电无液、适配组合高毛利模型。",
      tagline: "纯选品情报 · 零囤货 · 推广联盟支持",
      radarHeading: "雷达导航",
      freshDropsDirectory: "最新选品库",
      sourcingStack: "精简工具栈",
      fridayWeeklyRadar: "周五雷达周报",
      methodologyAbout: "选品方法论与关于我们",
      complianceHeading: "合规与声明",
      ftcDisclosure: "FTC 推广联盟披露",
      privacyPolicy: "隐私政策",
      termsOfUse: "使用条款与非履约免责声明",
      affiliateDisclosureTitle: "推广联盟披露",
      affiliateShort:
        "Under200g 由读者与合作伙伴支持免费运营。本站部分外链（含一件代发平台、采购渠道与电商 SaaS 工具）为私人推广联盟链接；通过这些链接注册或下单不会增加你的任何费用，我们可能获得少量推广佣金。",
      readFullDisclosure: "阅读完整披露",
      noFulfillmentTitle: "非履约免责声明",
      noFulfillment:
        "Under200g 仅提供独立选品研究与供应链情报，不销售、不仓储、不代发任何实物商品。所有采购、履约、清关及知识产权核查均由你与第三方供应商或平台独立完成；投放付费广告前请务必自行核查专利与商标。",
      allRightsReserved: "保留所有权利。",
      directLinkPrefix: "任意选品短链直达：",
    },
    home: {
      heroTitle: "抢在欧美广告内卷之前，锁定中国爆款轻小新奇特。",
      heroSubtitle:
        "每一期拆解均源自抖音、小红书与工厂一线，严控单件 200g 以内，附带透明美元到手成本、$24.99+ 组合装定价模型，以及即抄即拍的 3 秒 TikTok 钩子脚本。",
      baselineAria: "Under200g 强制选品红线标准",
      under200gSingle: "单件 <200g",
      batteryFree: "零电池",
      zeroLiquid: "零液体",
      bundleRetail: "$24.99+ 组合定价",
      viralHook: "3秒爆款脚本",
      inspectDrop: "查看最新选品",
      sourcingStackCta: "查看工具栈",
      envelopeHeader: "航空小包克重标尺 · 0–200G",
      latestOf: "最新 3 款 / 共",
      liveDropsCount: "款上线选品",
      avgSingleLanded: "平均单件到手成本",
      avgBundleProfit: "平均套装毛利",
      vettingHeading: "为什么每一款都能快速清关，并避开 $9.99 低价死局。",
      pillar1Title: "领先欧美 Ad Spy 工具 2–4 个月",
      pillar1Body:
        "当一款小玩意登上欧美广告监测榜时，广告 CPM（千次曝光成本）早已内卷。我们持续追踪抖音、小红书与源头工厂模具动态，在海外竞争稀薄时抢先锁定。",
      pillar2Title: "航空小包友好，售后零头疼",
      pillar2Body:
        "每款均通过严苛轻小包门槛：无电池、无液体、无易碎玻璃，涉及小磁铁会提前醒目标注走弱磁专线，避开扣关与高退货率。",
      pillar3Title: "天生适配组合装与自然流量",
      pillar3Body:
        "单卖廉价小商品只会被广告费吞噬利润。每份拆解都会设计自然的 2–4 件组合装把客单价拉到 $24.99 以上，并配套适合 TikTok 自然流实拍的视觉/ASMR 钩子。",
      radarHeading: "别再去抄昨天的旧爆款。",
      radarBody:
        "每周五发送一封 3 分钟精读邮件：精选 3 款 200g 以内中国新奇特，附带美元到手估算、物流合规提示与 3 秒 TikTok 开场脚本。",
      previewHeader: "周五情报周报预览",
      previewReadTime: "3 分钟速读",
      nextUntappedPick: "下一期周五蓝海选品",
      under200gLabel: "200g 以内",
    },
    directory: {
      ofLiveDrops: "款上线选品",
      showingOfLiveDrops: "当前展示 {shown} / 共 {total} 款上线选品",
      reset: "重置",
      filterAndSort: "筛选与排序",
      untappedShortNote: "蓝海未饱和 = 欧美几乎零投流 · 饱和旧品会自动下架归档。",
      untappedDesktopNote: "· 蓝海未饱和 = 欧美几乎零投流",
      retiredDesktopNote: "· 欧美广告饱和后自动归档旧编号",
      searchPlaceholder: "搜索编号 #014 或关键词...",
      searchAria: "按选品编号或关键词搜索",
      clearSearchAria: "清空搜索关键词",
      sortAria: "选品排序",
      allDrops: "全部选品",
      exactMatch: "精准匹配编号：",
      pressEnter: "（按 Enter 直达）",
      openTeardown: "查看完整拆解",
      noMatchesQuery: "没有找到匹配「{query}」的选品。",
      noMatchesCat: "「{cat}」分类下暂无上线选品。",
      noMatchesHint: "清空筛选条件，或直接点击下方已上线选品查看拆解。",
      resetFilters: "重置筛选",
      under5Landed: "$5 以内到手",
      twentyPlusProfit: "$20+ 套装毛利",
      smallMagnet: "含小磁铁",
      landed: "单件到手",
      bundle: "组合装",
      margin: "毛利",
      readTeardownCta: "查看拆解与采购链接",
    },
    weightGauge: {
      single: "单件",
      cap: "/ 200g 上限",
      over200gBundle: "套装超 200g",
      max: "200g 上限",
    },
    saturation: {
      prefix: "欧美饱和度：",
      whatMeansPrefix: "什么是「",
      whatMeansSuffix: "」",
      closeAria: "关闭饱和度说明",
    },
    newsletter: {
      emptyError: "请先输入邮箱地址（例如 you@store.com）。",
      invalidError: "请输入包含 @ 与域名的有效邮箱地址（例如 you@store.com）。",
      genericError: "暂时无法订阅，请稍后再试。",
      networkError: "网络错误，请检查连接后重试。",
      successHeading: "已加入周五雷达订阅名单。",
      defaultSuccess: "你已成功订阅每周五的选品雷达周报。",
      browseLive: "继续浏览上线选品",
      addAnother: "添加其他邮箱",
      placeholder: "you@store.com",
      ariaLabel: "输入订阅周五雷达周报的邮箱",
      joining: "提交中...",
      submitCta: "免费订阅周报",
      helper: "100% 免费选品情报。绝不推销高价课程，支持一键退订。",
    },
    dropPage: {
      allVettedDrops: "返回全部选品",
      dropLabel: "选品",
      verifiedRealPhoto: "经核验的供应商实拍产品图",
      studioRenderNote: "基于实拍与规格生成的棚拍参考图（下单前请在供应商页核对精确模具）",
      verifiedDate: "核验于",
      landed: "单件到手",
      target: "建议售价",
      margin: "毛利",
      chinaSignalTitle: "中国本土爆款信号",
      bundleHackTitle: "高客单组合装打法",
      logisticsTitle: "航空小包合规与知识产权核查",
      battery: "电池",
      noBattery: "无电池",
      liquid: "液体",
      dry: "干燥无液",
      magnet: "磁铁",
      smallFlagged: "含小磁铁（已标注）",
      noMagnet: "无磁铁",
      magnetWarningLead: "需走弱磁专线：",
      magnetWarningBody:
        "下单时请备注履约代理走弱磁航空小包渠道（通常每单增加约 $0.30–$0.60），确保顺利通过航空安检清关。",
      unitEconomicsTitle: "单品与组合财务账本 (USD)",
      grossBadge: "毛利率",
      estSourcingCost: "预估拿货成本（单件）",
      estAirPacketShip: "预估航空小包运费",
      singleLandedCost: "单件到手总成本",
      bundleLanded: "组合装到手成本",
      recommendedRetail: "建议组合零售价",
      estBundleProfit: "预估组合装毛利",
      bundleSavingsPrefix: "比单发省",
      bundleCombinedLabel: "合包航空件",
      bundleMultiPackNote: "多件套装采购价 + 单次合包航空小包运费",
      excludesFeesNote:
        "不含收款手续费（约 ${fee}）及付费广告 CPA。建议优先通过 TikTok 自然流量短视频测款。",
      nextVettedDrop: "雷达上的下一款已审核选品",
      moreVettedDrops: "更多 200g 以内精选拆解",
      viewAll: "查看全部 →",
      bundleMarginLabel: "组合毛利",
      inspectTeardown: "查看拆解",
      bottomRadarTitle: "每周五获取 3 款最新 200g 以内选品拆解。",
      bottomRadarSubtitle: "透明美元到手成本、物流合规提示与 3 秒 TikTok 开场脚本。",
    },
    affiliateBox: {
      headingPrefix: "采购与测款 · 选品",
      subtitle: "通过 CJ 寻源获取工厂精确报价，或买 1–2 个近似款样品先拍视频。",
      cjDirectTitle: "在 CJdropshipping 查看同款/近似款货源",
      cjDirectSub: "精选推广货源 · 无起订量 · 支持定制组合装",
      cjPortalTitle: "去 CJdropshipping 免费发图寻源报价",
      cjPortalSub: "上传产品图发起 CJ Sourcing · 对接 1688 工厂 · 无起订量",
      aeSimilarTitle: "在 AliExpress 买 1–2 个近似款样品",
      aeSimilarSub: "精选最接近近似款 · 快速到手拍 TikTok 视频",
      aePortalTitle: "在 AliExpress 找 1–2 个近似款样品",
      aePortalSub: "小批量样品直邮 · 快速测试自然流视频钩子",
      toolkitToggle: "建站、广告监测与美国仓工具包",
      platformTools: "个平台工具",
      toolkitIntro:
        "以下链接将打开各合作平台官网，方便你排查竞品广告、自动化同步库存或对比美国本土发货。",
      mineaTitle: "在 Dropship.io 复核欧美竞品与销量",
      mineaSub: "官方入口 · 竞品店铺销量与广告查询",
      autodsTitle: "用 AutoDS 自动同步库存与订单",
      autodsSub: "官方入口 · 价格与库存自动监控",
      zendropTitle: "在 Zendrop 对比美国本土履约",
      zendropSub: "官方入口 · 美国备用发货渠道",
      noStoreYet: "还没有独立站？",
      shopifyCta: "以 $1/月 开启 Shopify 店铺",
      shopifySuffix: "本周末就能上线 3 款组合装测款。",
      disclosureText: "推广联盟链接帮助 Under200g 保持完全免费，且不增加你的任何费用。",
      ftcDisclosure: "FTC 披露",
      mobileCjCta: "去 CJ 寻源报价",
      mobileProfit: "毛利",
      copyHook: "复制脚本",
      copied: "已复制",
      viewHook: "查看脚本",
    },
    storyboard: {
      title: "3 秒 TikTok 爆款拍摄分镜",
      copyHookScript: "复制完整脚本",
      copiedScript: "已复制脚本",
      selectToCopy: "请手动选中复制",
      beat1: "镜头 1 · 0–3 秒画面与收音指令",
      beat2: "镜头 2 · 画面字幕钩子（Text Overlay）",
      copyOverlay: "复制字幕",
      copied: "已复制",
      selectText: "手动选择",
      beatProtocolPrefix: "测款拍摄 SOP：",
      beatProtocolBody:
        "先下单 1–2 件样品，用自然光手持拍摄 3 条原声特写（突出动作质感或清脆声响），发自然流跑出播放后再考虑投付费广告。",
    },
    copyShortLink: {
      copy: "复制短链",
      copied: "已复制",
      failed: "复制失败",
    },
    stack: {
      title: "极简 200g 以内跨境选品工具栈。",
      subtitle:
        "测试中国轻小新奇特不需要订阅十几个昂贵软件。以下是从拿货打样、验证竞品到高客单组合装出单的三段式精简工作流。",
      disclosureLead: "读者支持运营：下方合作平台按钮包含推广联盟链接，不增加你的任何费用。",
      ftcDisclosure: "FTC 披露",
      starterHeading: "零基础刚起步？本周只需先开 2 个账号。",
      starterBody:
        "先用 CJdropshipping（免费注册）搭配 Shopify（$1/月新手套餐）测试前 3 个自然流组合装；视频起量后再按需加入 Dropship.io 和 AutoDS。",
      openCjFree: "免费注册 CJ",
      shopifyMo: "Shopify $1/月",
      optionalPrefix: "可选 ·",
      whatToCheck: "放量前重点核查",
      readyHeading: "准备好测试你的第一款 200g 以内选品了吗？",
      readyBody: "挑选一款已核验美元到手成本与 3 秒 TikTok 脚本的上线拆解。",
      browseDrops: "浏览最新选品",
      stages: [
        {
          stageLabel: "阶段 1 · 寻源与打样",
          heading: "获取工厂报价、定制组合套装与快速测款样品。",
          subtitle:
            "用 CJdropshipping 对接无起订量组合装与发图寻源，用 AliExpress 买 1–2 个近似款样品快速实拍 TikTok 视频。",
        },
        {
          stageLabel: "阶段 2 · 复核竞争度",
          heading: "花广告费前先确认欧美广告是否已经饱和。",
          subtitle: "交叉核验 TikTok 与 Meta 广告投放密度，确保在低 CPM 窗口期切入。",
        },
        {
          stageLabel: "阶段 3 · 独立站与自动化",
          heading: "周末搭好组合装独立站，出单后自动同步履约。",
          subtitle:
            "用 Shopify 快速上线高客单组合页，单量稳定后接入 AutoDS 自动化同步库存与运单。",
        },
      ],
      tools: {
        cjdropshipping: {
          pricingNote: "免费注册 · 按单付费",
          bestFor:
            "2x–3x 定制组合装、零起订量测款、发图免费对接 1688 工厂，以及专用轻小包/弱磁专线。",
          ctaLabel: "打开 CJdropshipping（无起订量）",
          recommendedBadge: "核心寻源",
          highlights: [
            "支持上传产品图直接发起中国工厂寻源报价",
            "无需高起订量即可定制组合套装与品牌包装袋",
            "配备 <200g 非带电轻小包与弱磁专用航空线路",
          ],
        },
        zendrop: {
          pricingNote: "提供免费起步版 · 进阶套餐",
          bestFor: "看重更稳定美国本土时效、自动履约与简洁后台体验的卖家。",
          ctaLabel: "查看 Zendrop 美国发货",
          recommendedBadge: "美国备用仓",
          highlights: [
            "顺滑对接 Shopify，自动同步订单与物流追踪",
            "为已验证爆款提供美国向优化时效线路",
            "支持定制感谢卡与组合装品牌包装",
          ],
        },
        autods: {
          pricingNote: "低门槛新手试用",
          bestFor: "同时测试多个新奇特角度，省去手动改价与盯库存的时间。",
          ctaLabel: "用 AutoDS 自动化上架",
          recommendedBadge: "提速层",
          highlights: [
            "一键导入商品至 Shopify、eBay 与 TikTok 店铺",
            "7×24 小时监控价格与库存，防止断货退款",
            "自动下单履约并回传物流单号",
          ],
        },
        minea: {
          pricingNote: "7 天免费试用 · Pro 套餐",
          bestFor: "复核中国爆款是否已被欧美独立站大规模起量或投流竞争。",
          ctaLabel: "在 Dropship.io 核验竞品与销量",
          recommendedBadge: "饱和度校验",
          highlights: [
            "实时追踪欧美 Shopify 独立站预估日销与活跃广告",
            "打样前确认商品是否仍处蓝海未饱和窗口",
            "参考同行组合装定价与高转化落地页结构",
          ],
        },
        shopify: {
          pricingNote: "$1/月 新手优惠",
          bestFor: "一个周末内搭建高转化、面向组合装的清爽独立站。",
          ctaLabel: "开启 Shopify（$1/月）",
          recommendedBadge: "独立站引擎",
          highlights: [
            "丰富组合装插件，将客单价从 $9.99 提升至 $24.99+",
            "专为 TikTok/Reels 主页流量优化的极速移动端结账",
            "一键集成 CJdropshipping、Zendrop 与 AutoDS",
          ],
        },
        aliexpress: {
          pricingNote: "按件买样 · 无起订量",
          bestFor: "快速下单 1–2 个近似款样品，用于抢拍 3 秒 TikTok 自然流 ASMR 视频。",
          ctaLabel: "去 AliExpress 买近似款样品",
          recommendedBadge: "快速打样",
          highlights: [
            "最快捷的 1–2 件样品采购通道，拿到手即可拍摄",
            "方便横向对比多家工厂配色、做工与规格",
            "可作为 CJdropshipping 报价的实用参考基准",
          ],
        },
      },
    },
    about: {
      title: "来自中国新奇特一线的供应链情报，拒绝大师割韭菜。",
      p1: "大多数欧美选品工具都在看后视镜。等一款小玩意出现在广告监测榜里，几百家跟卖店早就把广告 CPM 卷爆，还往往踩进超重、易碎或带电清关慢的退款大坑。",
      p2Prefix: "填补这 2 到 4 个月的信息差。我们持续追踪中国最快的新奇特发源渠道（抖音、小红书与源头工厂开模动态），每款商品必须先通过严苛的轻小包物流红线，才会发布完整拆解。",
      p2Suffix: "",
      standardHeading: "我们绝不妥协的 5 条选品红线",
      standards: [
        {
          lead: "严格单件 200g 以内：",
          body: "天然契合高速、稳定的航空小包计费区间，让 2x–4x 组合装依然轻盈低运费。",
        },
        {
          lead: "零电池、零液体：",
          body: "彻底避开危险品附加费、漏液破损与安全类客诉；含小磁铁会提前醒目标注走弱磁专线。",
        },
        {
          lead: "先算组合装毛利：",
          body: "拒绝 $9.99 赔本单品。每篇拆解都将 2–4 件组合成 $24.99–$29.99+ 套餐，保证 $15+ 毛利空间。",
        },
        {
          lead: "自然流视频钩子优先：",
          body: "每款都配好可直接开拍的 3 秒视觉/ASMR 分镜脚本，让你先用 TikTok 自然流验证需求再投广告。",
        },
        {
          lead: "饱和即下架归档：",
          body: "一旦某编号商品在欧美付费广告明显内卷，我们会将其从前台雷达退役，保持列表始终聚焦蓝海窗口。",
        },
      ],
      freeHeading: "Under200g 如何保持 100% 免费",
      freeBodyPrefix:
        "我们不囤货、不运营仓库，也绝不售卖 $997 培训课。Under200g 是一家独立 B2B 选品研究站，依靠与履约平台及电商软件（CJdropshipping、Zendrop、AutoDS、Dropship.io、Shopify、AliExpress）的推广联盟合作维持免费运营。查看完整",
      ftcDisclosure: "FTC 推广联盟披露",
      browseDrops: "浏览最新选品",
      exploreStack: "查看选品工具栈",
    },
    legal: {
      lastUpdated: "最后更新：2026 年 12 月",
      seeAlso: "另请参阅：",
      disclosureTitle: "FTC 推广联盟披露",
      summaryLabel: "摘要",
      disclosureSections: [
        {
          title: "1. 商业关联声明",
          paragraphs: [
            "依据美国联邦贸易委员会 (FTC) 16 CFR Part 255 广告推荐披露准则，请默认本站外链（特别是通过 /go/* 跳转的链接）均可能为推广联盟链接。",
            "我们的联盟合作伙伴涵盖第三方一件代发平台、货源市场与电商 SaaS 工具，包括 CJdropshipping、Zendrop、AutoDS、Dropship.io、Shopify 及 AliExpress。",
          ],
        },
        {
          title: "2. 绝不增加你的额外费用",
          paragraphs: [
            "通过推广链接注册试用或下单采购不会提高你的任何费用；部分合作链接反而提供平台专属新手优惠。",
          ],
        },
        {
          title: "3. 编辑独立性",
          paragraphs: [
            "我们的选品严格基于供应链硬指标（单件 <200g、无电无液、中外时间差与组合装毛利）。推广合作不影响选品结论，不接受任何供应商付费上榜。",
          ],
        },
        {
          title: "4. 非代理与非履约声明",
          paragraphs: [
            "Under200g 仅提供独立选品研究情报，不参与任何实物买卖或物流履约。一切采购、清关与售后关系均仅存在于你与第三方平台之间。",
          ],
        },
      ],
      privacyTitle: "隐私政策",
      privacyIntro:
        "Under200g 为资讯研究类站点，不设用户注册账号、购物车或站内支付，仅收集以下两类极少量信息：",
      privacyList: [
        {
          lead: "电子邮箱（自愿提供）：",
          body: "仅在你主动订阅免费「周五雷达周报」时收集。",
        },
        {
          lead: "匿名聚合统计：",
          body: "在启用 Google Analytics 4 (GA4) 时，通过匿名页面浏览与外链点击事件帮助我们优化选品内容。",
        },
      ],
      privacySections: [
        {
          title: "2. 邮箱用途说明",
          body: "你的邮箱仅用于通过第三方邮件服务商（如 Beehiiv）发送周五选品周报与重要选品更新。我们绝不出售、出租或交换订阅名单，每封邮件底部均支持一键退订。",
        },
        {
          title: "3. 第三方链接与 Cookie",
          body: "当你点击 /go/* 外链跳转后，将进入第三方供应商或软件平台，受其自身隐私政策与联盟 Cookie 规则约束。",
        },
        {
          title: "4. 你的数据权利 (GDPR / CCPA)",
          body: "你可随时通过邮件底部的退订链接或发送邮件联系我们，要求查询、更正或删除你的订阅记录。",
        },
      ],
      termsTitle: "使用条款与非履约免责声明",
      noFulfillmentNotice: "非履约提示",
      termsSections: [
        {
          title: "1. 仅供参考用途",
          body: "Under200g 发布的所有选品拆解、美元成本估算、克重数据、组合定价与 TikTok 脚本均仅用于 B2B 资讯参考。实际工厂报价、运费附加费、汇率及广告 CPM 每日均会波动。",
        },
        {
          title: "2. 不对利润或合规作担保",
          body: "预估毛利不含付费广告费、支付通道费、税费/VAT、退货损耗与店铺固定成本。本站任何内容均不构成财务、法律、报关或商业建议。",
        },
        {
          title: "3. 知识产权与产品安全核查",
          body: "虽然我们会初步排查明显品牌商标与基础航空限制，但在进口、上架或投放广告前，你须独立承担专利、商标、版权、安全认证及目的国进口合规的核查责任。",
        },
        {
          title: "4. 第三方交易免责",
          body: "Under200g 不是你与任何采购平台、工厂、物流承运商或软件商之间的交易当事方，对供应商纠纷、货损、海关扣件、丢包或广告账户受限不承担任何责任。",
        },
      ],
    },
    notFound: {
      title: "雷达上暂时还没有这个编号的选品。",
      bodyPrefix: "请核对选品编号（例如",
      bodySuffix: "），或直接浏览全部已审核的 200g 以内选品拆解。",
      browseDrops: "浏览全部选品",
      viewStack: "查看工具栈",
    },
  },
};

export function getLocalizedDrop(
  drop: DropProduct,
  locale: Locale
): {
  title: string;
  shortSummary: string;
  highlights: string[];
  intelligence: DropIntelligence;
} {
  if (locale === "en" || !drop.translations?.[locale]) {
    return {
      title: drop.title,
      shortSummary: drop.shortSummary,
      highlights: drop.highlights,
      intelligence: drop.intelligence,
    };
  }

  const tr = drop.translations[locale];
  return {
    title: tr?.title ?? drop.title,
    shortSummary: tr?.shortSummary ?? drop.shortSummary,
    highlights: tr?.highlights ?? drop.highlights,
    intelligence: {
      chinaSignal: tr?.intelligence?.chinaSignal ?? drop.intelligence.chinaSignal,
      bundleHack: tr?.intelligence?.bundleHack ?? drop.intelligence.bundleHack,
      riskCheck: tr?.intelligence?.riskCheck ?? drop.intelligence.riskCheck,
      viralHookScript:
        tr?.intelligence?.viralHookScript ?? drop.intelligence.viralHookScript,
    },
  };
}

export function formatLocalizedDate(isoDate: string, locale: Locale): string {
  const date = new Date(isoDate);
  if (Number.isNaN(date.getTime())) return isoDate;
  const intlLocale =
    locale === "zh" ? "zh-CN" : locale === "es" ? "es-ES" : "en-US";
  return new Intl.DateTimeFormat(intlLocale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}
