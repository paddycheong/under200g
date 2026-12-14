import { GoogleGenAI } from "@google/genai";
import {
  DROP_CATEGORIES,
  SATURATION_LEVELS,
  type DropCategory,
  type DropProduct,
  type SaturationLevel,
} from "./types";
import { round2, slugify } from "./admin-drops";

const TEXT_MODEL = "gemini-4-hydrogen";
const IMAGE_MODEL = "gemini-nano-banana-2.1";

export type NanoBananaStudioMode =
  | "studio_hero"
  | "bundle_pack"
  | "in_hand_scale";

export interface IntakeGenerationInput {
  id: string;
  rawNotes: string;
  weightGrams: number;
  unitCostInputUsd: number;
  categoryHint?: DropCategory;
  hasMagnet: boolean;
  bundlePackSize?: number;
  imageBase64?: string;
  imageMimeType?: string;
  heroImageUrl: string;
  referenceImageUrl?: string;
  photoSource: "real_photo" | "nano_banana_ref";
  publishedAt: string;
  cjSlug: string;
  aeSlug?: string;
  sourcingChannel?: string;
}

export interface AiTeardownResult {
  passedSop: boolean;
  sopScore: number;
  rejectionReason?: string;
  drop: DropProduct;
  mode: "gemini" | "manual_fallback";
}

function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({ apiKey });
}

export function isGeminiConfigured(): boolean {
  return Boolean(process.env.GEMINI_API_KEY?.trim());
}

function buildStudioPrompt(
  mode: NanoBananaStudioMode,
  bundlePackSize: number,
  customNote?: string
): string {
  const extra = customNote?.trim()
    ? ` Additional refinement: ${customNote.trim()}.`
    : "";

  switch (mode) {
    case "bundle_pack":
      return `Using the attached real product photograph as the strict physical reference, render a high-resolution e-commerce studio photograph displaying a neat ${bundlePackSize}-pack bundle of this exact item arranged at an editorial angle on a light matte stone slab against a pale neutral light-gray seamless backdrop (#F4F5F7). Preserve the exact physical geometry, molding seams, proportions, mechanism, and authentic material finish from the reference photo without inventing new parts. Remove all Chinese text overlays, watermarks, price badges, and cluttered background elements. Soft diffused three-point studio lighting creates gentle architectural shadows. Shot with a 65mm macro lens at f/8 for razor-sharp focus across all units, clean modern B2B catalog aesthetic, zero text or logos.${extra} 4:3 landscape format.`;

    case "in_hand_scale":
      return `Using the attached real product photograph as the strict physical reference, create a candid photorealistic lifestyle close-up showing a human hand naturally holding or operating this exact micro-gadget over a clean minimalist light-wood desk to clearly demonstrate its compact palm-sized scale. Preserve the exact physical shape, material texture, colorway, and proportions of the reference product with zero hallucinated buttons or extra features. Remove all Chinese text overlays and watermarks. Soft natural daylight from a side window produces realistic skin texture and gentle shadows. Shot with a 50mm lens at f/2.8 with crisp focus on the product and softly blurred desk background, zero text or logos.${extra} 4:3 landscape format.`;

    case "studio_hero":
    default:
      return `Using the attached real product photograph as the strict physical reference, render a high-resolution studio product photograph of this exact item resting on a smooth pale neutral light-gray seamless matte surface (#F4F5F7). Preserve the exact industrial geometry, proportions, surface texture, seams, hardware parts, and colorway from the reference photo without altering its design. Remove all Chinese text overlays, watermarks, price badges, and cluttered background objects. Illuminate with soft diffused three-point studio lighting from a 45-degree angle to create gentle architectural shadows and natural material reflections. Shot with an 85mm macro lens at f/5.6 from a slight three-quarter elevated angle, razor-sharp focus across the entire object, clean modern B2B editorial catalog aesthetic, zero text or logos.${extra} 4:3 landscape format.`;
  }
}

/**
 * Renders a photo-grounded 4:3 studio product photograph using Nano Banana 2.1
 * (`gemini-nano-banana-2.1`) strictly anchored to the uploaded real reference photo.
 */
export async function renderStudioPhotoWithNanoBanana(params: {
  referenceBase64: string;
  referenceMimeType: string;
  mode: NanoBananaStudioMode;
  bundlePackSize?: number;
  customRefinement?: string;
}): Promise<{ buffer: Buffer; mimeType: string }> {
  const client = getGeminiClient();
  if (!client) {
    throw new Error(
      "GEMINI_API_KEY is not configured in .env.local. Add it to enable Nano Banana studio rendering."
    );
  }

  const prompt = buildStudioPrompt(
    params.mode,
    params.bundlePackSize ?? 3,
    params.customRefinement
  );

  const interaction = await client.interactions.create({
    model: IMAGE_MODEL,
    input: [
      {
        type: "image",
        data: params.referenceBase64,
        mime_type: params.referenceMimeType as
          | "image/jpeg"
          | "image/png"
          | "image/webp",
      },
      {
        type: "text",
        text: prompt,
      },
    ],
    response_format: {
      type: "image",
      aspect_ratio: "4:3",
    },
    store: false,
  });

  const outputImage = interaction.output_image;
  if (!outputImage?.data) {
    throw new Error(
      "Nano Banana did not return an image. Check API quota or refine the reference photo."
    );
  }

  return {
    buffer: Buffer.from(outputImage.data, "base64"),
    mimeType: outputImage.mime_type ?? "image/jpeg",
  };
}

/**
 * Deterministic math helper keeping single & bundle USD economics consistent.
 */
function calculateEconomics(params: {
  weightGrams: number;
  estProductCostUsd: number;
  hasMagnet: boolean;
  bundlePackSize: number;
  recommendedBundlePriceUsd?: number;
}) {
  const baseShipping = params.weightGrams <= 50 ? 2.85 : params.weightGrams <= 110 ? 3.15 : 3.65;
  const estShippingUsd = round2(baseShipping + (params.hasMagnet ? 0.45 : 0));
  const estProductCostUsd = round2(Math.max(0.4, params.estProductCostUsd));
  const estLandedCostUsd = round2(estProductCostUsd + estShippingUsd);

  const packSize = Math.max(2, Math.min(6, Math.round(params.bundlePackSize)));
  const bundleWeightGrams = Math.round(params.weightGrams * packSize);
  const bundleShipExtra = packSize <= 3 ? 0.6 : 1.05;
  const estBundleLandedCostUsd = round2(
    estProductCostUsd * packSize + estShippingUsd + bundleShipExtra
  );

  const minRecommended = Math.max(22.99, Math.ceil(estBundleLandedCostUsd + 16) - 0.01);
  const recommendedBundlePriceUsd = round2(
    params.recommendedBundlePriceUsd && params.recommendedBundlePriceUsd >= 22.99
      ? params.recommendedBundlePriceUsd
      : minRecommended
  );
  const estGrossMarginUsd = round2(
    recommendedBundlePriceUsd - estBundleLandedCostUsd
  );

  return {
    bundlePackSize: packSize,
    bundleWeightGrams,
    estProductCostUsd,
    estShippingUsd,
    estLandedCostUsd,
    estBundleLandedCostUsd,
    recommendedBundlePriceUsd,
    estGrossMarginUsd,
  };
}

const TEARDOWN_JSON_SCHEMA = {
  type: "object",
  properties: {
    passedSop: { type: "boolean" },
    sopScore: { type: "number" },
    rejectionReason: { type: "string" },
    title: { type: "string" },
    slug: { type: "string" },
    shortSummary: { type: "string" },
    category: {
      type: "string",
      enum: [...DROP_CATEGORIES],
    },
    saturation: {
      type: "string",
      enum: [...SATURATION_LEVELS],
    },
    highlights: {
      type: "array",
      items: { type: "string" },
    },
    detectedBatteryOrLiquid: { type: "boolean" },
    detectedSmallMagnet: { type: "boolean" },
    bundlePackSize: { type: "number" },
    recommendedBundlePriceUsd: { type: "number" },
    chinaSignal: { type: "string" },
    bundleHack: { type: "string" },
    riskCheck: { type: "string" },
    viralHookScript: { type: "string" },
  },
  required: [
    "passedSop",
    "sopScore",
    "title",
    "slug",
    "shortSummary",
    "category",
    "saturation",
    "highlights",
    "detectedBatteryOrLiquid",
    "detectedSmallMagnet",
    "bundlePackSize",
    "recommendedBundlePriceUsd",
    "chinaSignal",
    "bundleHack",
    "riskCheck",
    "viralHookScript",
  ],
};

/**
 * Generates an SOP-audited English B2B teardown from raw Chinese/English supplier
 * notes + real reference photo using Gemini 4 Hydrogen (`gemini-4-hydrogen`).
 * Falls back cleanly to a structured draft template when `GEMINI_API_KEY` is unset.
 */
export async function generateDropTeardown(
  input: IntakeGenerationInput
): Promise<AiTeardownResult> {
  const client = getGeminiClient();

  if (!client) {
    return buildManualFallbackTeardown(input);
  }

  const systemInstruction = `You are the senior China-to-West supply chain analyst for Under200g (a B2B sourcing intelligence radar for overseas Shopify/TikTok dropshippers).
Evaluate the product notes and real reference photograph against strict Under200g SOP rules:
1. HARD RED LINES (set passedSop=false and explain in rejectionReason if violated):
   - Single-unit weight >= 200g
   - Contains ANY battery/USB-rechargeable cell or liquid/gel/perfume/powder
   - Features copyrighted characters or luxury brand logos visible in the photo or notes
   - Ingestible, skincare, medical claim, or fragile thin glass
2. Small weak magnets ARE allowed (set detectedSmallMagnet=true and advise using a magnetic small-packet line in riskCheck).
3. Write in crisp, analytical, zero-hype B2B English (Linear/Stripe editorial tone). NEVER mention RMB/CNY/¥ prices or 1688 URLs — use USD estimates only.
4. Score 0–100 across Weight/Safety (25), Bundle Economics (25), China-to-West Time Gap (25), and 3s Visual/ASMR Hook (25).
5. viralHookScript MUST format cleanly with [0–3s visual/ASMR action] on line 1 and Text Overlay: "..." on line 2.`;

  const userText = `Analyze this sourcing candidate and output JSON matching the schema:
- Single-Unit Weight: ${input.weightGrams}g
- Est. Product Sourcing Cost (USD): $${input.unitCostInputUsd.toFixed(2)}
- Category Hint: ${input.categoryHint ?? "Choose best of Desk & EDC, Pet Quirks, Car & Home, Gift & Prank"}
- User Magnet Flag: ${input.hasMagnet ? "Yes (small magnet)" : "No"}
- Preferred Bundle Size: ${input.bundlePackSize ?? 3}
- Raw Sourcing Notes:
${input.rawNotes}`;

  const multimodalInput: Array<
    | { type: "text"; text: string }
    | { type: "image"; data: string; mime_type: "image/jpeg" | "image/png" | "image/webp" }
  > = [{ type: "text", text: userText }];

  if (input.imageBase64 && input.imageMimeType) {
    multimodalInput.push({
      type: "image",
      data: input.imageBase64,
      mime_type: input.imageMimeType as "image/jpeg" | "image/png" | "image/webp",
    });
  }

  const interaction = await client.interactions.create({
    model: TEXT_MODEL,
    system_instruction: systemInstruction,
    input: multimodalInput,
    response_format: {
      type: "text",
      mime_type: "application/json",
      schema: TEARDOWN_JSON_SCHEMA,
    },
    store: false,
  });

  const rawJson = interaction.output_text;
  if (!rawJson) {
    throw new Error("Gemini returned an empty response while generating teardown.");
  }

  const parsed = JSON.parse(rawJson) as {
    passedSop: boolean;
    sopScore: number;
    rejectionReason?: string;
    title: string;
    slug: string;
    shortSummary: string;
    category: DropCategory;
    saturation: SaturationLevel;
    highlights: string[];
    detectedBatteryOrLiquid: boolean;
    detectedSmallMagnet: boolean;
    bundlePackSize: number;
    recommendedBundlePriceUsd: number;
    chinaSignal: string;
    bundleHack: string;
    riskCheck: string;
    viralHookScript: string;
  };

  const hasMagnet = Boolean(input.hasMagnet || parsed.detectedSmallMagnet);
  const econ = calculateEconomics({
    weightGrams: input.weightGrams,
    estProductCostUsd: input.unitCostInputUsd,
    hasMagnet,
    bundlePackSize: parsed.bundlePackSize || input.bundlePackSize || 3,
    recommendedBundlePriceUsd: parsed.recommendedBundlePriceUsd,
  });

  const safeSlug = slugify(parsed.slug || parsed.title);
  const passedSop =
    Boolean(parsed.passedSop) &&
    !parsed.detectedBatteryOrLiquid &&
    input.weightGrams > 0 &&
    input.weightGrams < 200 &&
    econ.estLandedCostUsd <= 7.0;

  const drop: DropProduct = {
    id: input.id,
    slug: safeSlug,
    title: parsed.title.trim(),
    shortSummary: parsed.shortSummary.trim(),
    category: DROP_CATEGORIES.includes(parsed.category)
      ? parsed.category
      : input.categoryHint ?? "Desk & EDC",
    saturation: SATURATION_LEVELS.includes(parsed.saturation)
      ? parsed.saturation
      : "Untapped",
    imageUrl: input.heroImageUrl,
    photoSource: input.photoSource,
    referenceImageUrl: input.referenceImageUrl,
    sopScore: Math.round(parsed.sopScore ?? 80),
    sourcingChannel: input.sourcingChannel ?? "Local Intake Studio (Gemini AI)",
    gallery: [],
    publishedAt: input.publishedAt,
    highlights: (parsed.highlights ?? []).slice(0, 3),
    specs: {
      weightGrams: Math.round(input.weightGrams),
      bundlePackSize: econ.bundlePackSize,
      bundleWeightGrams: econ.bundleWeightGrams,
      hasBattery: parsed.detectedBatteryOrLiquid ? true : false,
      hasLiquid: false,
      hasMagnet,
      estProductCostUsd: econ.estProductCostUsd,
      estShippingUsd: econ.estShippingUsd,
      estLandedCostUsd: econ.estLandedCostUsd,
      estBundleLandedCostUsd: econ.estBundleLandedCostUsd,
      recommendedBundlePriceUsd: econ.recommendedBundlePriceUsd,
      estGrossMarginUsd: econ.estGrossMarginUsd,
    },
    intelligence: {
      chinaSignal: parsed.chinaSignal.trim(),
      bundleHack: parsed.bundleHack.trim(),
      riskCheck: parsed.riskCheck.trim(),
      viralHookScript: parsed.viralHookScript.trim(),
    },
    affiliateSlugs: {
      cj: input.cjSlug,
      zendrop: "zendrop",
      autods: "autods",
      minea: "minea",
      ...(input.aeSlug ? { aliexpress: input.aeSlug } : {}),
    },
  };

  return {
    passedSop,
    sopScore: Math.round(parsed.sopScore ?? 80),
    rejectionReason: parsed.rejectionReason,
    drop,
    mode: "gemini",
  };
}

function buildManualFallbackTeardown(
  input: IntakeGenerationInput
): AiTeardownResult {
  const firstLine =
    input.rawNotes
      .split(/\r?\n/)
      .map((l) => l.trim())
      .find(Boolean) ?? `Micro-Novelty Drop ${input.id}`;

  const cleanTitle = firstLine.slice(0, 68);
  const econ = calculateEconomics({
    weightGrams: input.weightGrams,
    estProductCostUsd: input.unitCostInputUsd,
    hasMagnet: input.hasMagnet,
    bundlePackSize: input.bundlePackSize ?? 3,
  });

  const drop: DropProduct = {
    id: input.id,
    slug: slugify(cleanTitle),
    title: cleanTitle,
    shortSummary:
      "Lightweight Chinese micro-novelty pick pre-vetted under 200g for bundle testing. Edit summary in draft JSON or configure GEMINI_API_KEY for full AI teardown.",
    category: input.categoryHint ?? "Desk & EDC",
    saturation: "Untapped",
    imageUrl: input.heroImageUrl,
    photoSource: input.photoSource,
    referenceImageUrl: input.referenceImageUrl,
    sopScore: 80,
    sourcingChannel: input.sourcingChannel ?? "Local Intake Studio (Manual Mode)",
    gallery: [],
    publishedAt: input.publishedAt,
    highlights: [
      `${Math.round(input.weightGrams)}g Lightweight`,
      `${econ.bundlePackSize}-Pack Bundle`,
      "Zero Battery",
    ],
    specs: {
      weightGrams: Math.round(input.weightGrams),
      bundlePackSize: econ.bundlePackSize,
      bundleWeightGrams: econ.bundleWeightGrams,
      hasBattery: false,
      hasLiquid: false,
      hasMagnet: input.hasMagnet,
      estProductCostUsd: econ.estProductCostUsd,
      estShippingUsd: econ.estShippingUsd,
      estLandedCostUsd: econ.estLandedCostUsd,
      estBundleLandedCostUsd: econ.estBundleLandedCostUsd,
      recommendedBundlePriceUsd: econ.recommendedBundlePriceUsd,
      estGrossMarginUsd: econ.estGrossMarginUsd,
    },
    intelligence: {
      chinaSignal:
        "Spotted gaining early organic momentum on Chinese novelty channels before widespread Western store saturation. (Add GEMINI_API_KEY to auto-author full English trend analysis.)",
      bundleHack: `Selling a single unit at $9.99 compresses margins. Package as a ${econ.bundlePackSize}-Pack Bundle (${econ.bundleWeightGrams}g total, est. $${econ.estBundleLandedCostUsd.toFixed(
        2
      )} landed) retailing at $${econ.recommendedBundlePriceUsd.toFixed(
        2
      )} for +$${econ.estGrossMarginUsd.toFixed(2)} est. gross margin.`,
      riskCheck: input.hasMagnet
        ? "Zero battery and zero liquid. Contains small magnet — select a magnetic small-packet air line and use unbranded molds only."
        : "Zero battery, zero liquid, and zero magnet. Lightweight low-breakage transit profile; source unbranded molds only.",
      viralHookScript:
        '[0–3s Close-up handheld demo with crisp ambient sound, zero talking]\nText Overlay: "Why is nobody in the US selling this lightweight upgrade yet?"',
    },
    affiliateSlugs: {
      cj: input.cjSlug,
      zendrop: "zendrop",
      autods: "autods",
      minea: "minea",
      ...(input.aeSlug ? { aliexpress: input.aeSlug } : {}),
    },
  };

  return {
    passedSop: input.weightGrams > 0 && input.weightGrams < 200 && econ.estLandedCostUsd <= 7,
    sopScore: 80,
    drop,
    mode: "manual_fallback",
  };
}
