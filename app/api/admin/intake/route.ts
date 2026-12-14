import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/admin-guard";
import {
  getAdminDropsOverview,
  round2,
  saveDraftDrop,
  saveImageBufferToPublic,
  validateDropRecord,
} from "@/lib/admin-drops";
import {
  generateDropTeardown,
  isGeminiConfigured,
  renderStudioPhotoWithNanoBanana,
  type NanoBananaStudioMode,
} from "@/lib/ai-sourcing";
import { upsertAffiliateOverride } from "@/data/affiliates";
import { DROP_CATEGORIES, type DropCategory } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const DEFAULT_RMB_TO_USD = 7.2;

export async function POST(request: NextRequest) {
  if (!isAuthorizedAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await request.formData();
    const photoFile = formData.get("photo");

    if (!(photoFile instanceof File) || photoFile.size === 0) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "A real product photograph (.jpg, .png, or .webp) is required. Under200g never publishes ungrounded drawings.",
        },
        { status: 400 }
      );
    }

    if (!ALLOWED_MIME_TYPES.has(photoFile.type)) {
      return NextResponse.json(
        {
          ok: false,
          error: `Unsupported photo format "${photoFile.type}". Only real photographic JPG, PNG, or WebP files are accepted.`,
        },
        { status: 400 }
      );
    }

    const weightGrams = Number(formData.get("weightGrams"));
    if (!Number.isFinite(weightGrams) || weightGrams <= 0 || weightGrams >= 200) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Single-unit weight must be greater than 0g and strictly under 200g.",
        },
        { status: 400 }
      );
    }

    const rawCost = Number(formData.get("unitCost"));
    const currency = String(formData.get("currency") ?? "RMB").toUpperCase();
    if (!Number.isFinite(rawCost) || rawCost <= 0) {
      return NextResponse.json(
        { ok: false, error: "Please enter a valid single-unit product cost." },
        { status: 400 }
      );
    }

    const unitCostInputUsd =
      currency === "RMB" ? round2(rawCost / DEFAULT_RMB_TO_USD) : round2(rawCost);

    const rawNotes = String(formData.get("rawNotes") ?? "").trim();
    if (!rawNotes) {
      return NextResponse.json(
        {
          ok: false,
          error: "Please paste brief product notes (name, selling angle, Douyin/1688 signal).",
        },
        { status: 400 }
      );
    }

    const categoryRaw = String(formData.get("category") ?? "");
    const categoryHint = DROP_CATEGORIES.includes(categoryRaw as DropCategory)
      ? (categoryRaw as DropCategory)
      : undefined;

    const hasMagnet = String(formData.get("hasMagnet") ?? "false") === "true";
    const bundlePackSize = Number(formData.get("bundlePackSize") ?? 3) || 3;
    const useNanoBanana =
      String(formData.get("useNanoBanana") ?? "false") === "true";
    const studioMode = (String(formData.get("studioMode") ?? "studio_hero") ||
      "studio_hero") as NanoBananaStudioMode;
    const customPhotoNote = String(formData.get("customPhotoNote") ?? "").trim();

    const cjUrl = String(formData.get("cjUrl") ?? "").trim();
    const aeUrl = String(formData.get("aeUrl") ?? "").trim();

    const overview = getAdminDropsOverview();
    const id = overview.nextId;

    const arrayBuffer = await photoFile.arrayBuffer();
    const refBuffer = Buffer.from(arrayBuffer);
    const refBase64 = refBuffer.toString("base64");

    // Save the real original photograph first
    const referenceImageUrl = saveImageBufferToPublic(
      refBuffer,
      `${id}-reference`,
      photoFile.type
    );

    let heroImageUrl = referenceImageUrl;
    let photoSource: "real_photo" | "nano_banana_ref" = "real_photo";
    let nanoBananaNote: string | undefined;

    if (useNanoBanana) {
      if (!isGeminiConfigured()) {
        nanoBananaNote =
          "GEMINI_API_KEY is not configured yet — saved your original real photo directly.";
      } else {
        const rendered = await renderStudioPhotoWithNanoBanana({
          referenceBase64: refBase64,
          referenceMimeType: photoFile.type,
          mode: studioMode,
          bundlePackSize,
          customRefinement: customPhotoNote || undefined,
        });
        heroImageUrl = saveImageBufferToPublic(
          rendered.buffer,
          `${id}-studio`,
          rendered.mimeType
        );
        photoSource = "nano_banana_ref";
      }
    }

    // Register product-specific affiliate overrides if URLs were supplied
    let cjSlug = "cj-home";
    if (cjUrl && /^https?:\/\//i.test(cjUrl)) {
      cjSlug = `cj-${id}`;
      upsertAffiliateOverride(cjSlug, {
        url: cjUrl,
        partner: "CJdropshipping",
        label: `CJdropshipping — Drop #${id}`,
        matchType: "direct_affiliate",
      });
    }

    let aeSlug: string | undefined = "aliexpress-home";
    if (aeUrl && /^https?:\/\//i.test(aeUrl)) {
      aeSlug = `ae-${id}`;
      upsertAffiliateOverride(aeSlug, {
        url: aeUrl,
        partner: "AliExpress",
        label: `AliExpress — Drop #${id}`,
        matchType: "similar_affiliate",
      });
    }

    const result = await generateDropTeardown({
      id,
      rawNotes,
      weightGrams,
      unitCostInputUsd,
      categoryHint,
      hasMagnet,
      bundlePackSize,
      imageBase64: refBase64,
      imageMimeType: photoFile.type,
      heroImageUrl,
      referenceImageUrl,
      photoSource,
      publishedAt: overview.nextScheduleSlot,
      cjSlug,
      aeSlug,
    });

    const saved = saveDraftDrop(result.drop);
    const validation = validateDropRecord(result.drop);

    return NextResponse.json({
      ok: true,
      mode: result.mode,
      passedSop: result.passedSop,
      sopScore: result.sopScore,
      rejectionReason: result.rejectionReason,
      nanoBananaNote,
      fileName: saved.fileName,
      drop: result.drop,
      validation,
    });
  } catch (error) {
    console.error("[Admin Intake] Error:", error);
    return NextResponse.json(
      {
        ok: false,
        error:
          error instanceof Error ? error.message : "Failed to process intake.",
      },
      { status: 500 }
    );
  }
}
