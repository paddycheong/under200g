import fs from "node:fs";
import path from "node:path";
import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/admin-guard";
import {
  approveDraftToLive,
  deleteDraftById,
  findDropFileById,
  rescheduleDrop,
  saveImageBufferToPublic,
  unpublishToDraft,
  validateDropRecord,
} from "@/lib/admin-drops";
import {
  renderStudioPhotoWithNanoBanana,
  type NanoBananaStudioMode,
} from "@/lib/ai-sourcing";
import { upsertAffiliateOverride } from "@/data/affiliates";
import { SATURATION_LEVELS, type SaturationLevel } from "@/lib/types";

export const dynamic = "force-dynamic";

const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  if (!isAuthorizedAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  const contentType = request.headers.get("content-type") ?? "";

  try {
    // Multipart photo upload / replacement directly onto an existing draft
    if (contentType.includes("multipart/form-data")) {
      const found = findDropFileById(id);
      if (!found) {
        return NextResponse.json(
          { ok: false, error: `Drop #${id} not found.` },
          { status: 404 }
        );
      }

      const formData = await request.formData();
      const photoFile = formData.get("photo");
      if (!(photoFile instanceof File) || photoFile.size === 0) {
        return NextResponse.json(
          { ok: false, error: "Please choose a real JPG, PNG, or WebP photo." },
          { status: 400 }
        );
      }
      if (!ALLOWED_MIME_TYPES.has(photoFile.type)) {
        return NextResponse.json(
          {
            ok: false,
            error: `Unsupported file type "${photoFile.type}". Use JPG, PNG, or WebP only.`,
          },
          { status: 400 }
        );
      }

      const useNanoBanana =
        String(formData.get("useNanoBanana") ?? "false") === "true";
      const studioMode = (String(formData.get("studioMode") ?? "studio_hero") ||
        "studio_hero") as NanoBananaStudioMode;
      const customRefinement = String(
        formData.get("customRefinement") ?? ""
      ).trim();

      const refBuffer = Buffer.from(await photoFile.arrayBuffer());
      const referenceImageUrl = saveImageBufferToPublic(
        refBuffer,
        `${found.drop.id}-${found.drop.slug}-ref`,
        photoFile.type
      );

      let heroImageUrl = referenceImageUrl;
      let photoSource: "real_photo" | "nano_banana_ref" = "real_photo";

      if (useNanoBanana) {
        const rendered = await renderStudioPhotoWithNanoBanana({
          referenceBase64: refBuffer.toString("base64"),
          referenceMimeType: photoFile.type,
          mode: studioMode,
          bundlePackSize: found.drop.specs.bundlePackSize,
          customRefinement: customRefinement || undefined,
        });
        heroImageUrl = saveImageBufferToPublic(
          rendered.buffer,
          `${found.drop.id}-${found.drop.slug}-studio`,
          rendered.mimeType
        );
        photoSource = "nano_banana_ref";
      }

      const updated = {
        ...found.drop,
        imageUrl: heroImageUrl,
        referenceImageUrl,
        photoSource,
      };
      fs.writeFileSync(
        found.filePath,
        `${JSON.stringify(updated, null, 2)}\n`,
        "utf-8"
      );

      return NextResponse.json({
        ok: true,
        drop: updated,
        validation: validateDropRecord(updated),
      });
    }

    // JSON actions: approve, unpublish, reschedule, delete, update_fields, rerender_photo
    const body = (await request.json()) as {
      action?: string;
      publishedAt?: string;
      mode?: "now" | "schedule";
      studioMode?: NanoBananaStudioMode;
      customRefinement?: string;
      fields?: {
        title?: string;
        shortSummary?: string;
        saturation?: SaturationLevel;
        viralHookScript?: string;
        cjUrl?: string;
        aeUrl?: string;
      };
    };

    switch (body.action) {
      case "approve": {
        const publishIso =
          body.mode === "schedule" && body.publishedAt
            ? new Date(body.publishedAt).toISOString()
            : new Date().toISOString();
        const result = approveDraftToLive(id, publishIso);
        return NextResponse.json({ ok: true, ...result });
      }

      case "unpublish": {
        const drop = unpublishToDraft(id);
        return NextResponse.json({ ok: true, drop });
      }

      case "reschedule": {
        if (!body.publishedAt) {
          return NextResponse.json(
            { ok: false, error: "Missing publishedAt date." },
            { status: 400 }
          );
        }
        const drop = rescheduleDrop(id, body.publishedAt);
        return NextResponse.json({ ok: true, drop });
      }

      case "delete": {
        deleteDraftById(id);
        return NextResponse.json({ ok: true, deletedId: id });
      }

      case "update_fields": {
        const found = findDropFileById(id);
        if (!found) {
          return NextResponse.json(
            { ok: false, error: `Drop #${id} not found.` },
            { status: 404 }
          );
        }

        const f = body.fields ?? {};
        const updated = {
          ...found.drop,
          title: f.title?.trim() || found.drop.title,
          shortSummary: f.shortSummary?.trim() || found.drop.shortSummary,
          saturation:
            f.saturation && SATURATION_LEVELS.includes(f.saturation)
              ? f.saturation
              : found.drop.saturation,
          intelligence: {
            ...found.drop.intelligence,
            viralHookScript:
              f.viralHookScript?.trim() ||
              found.drop.intelligence.viralHookScript,
          },
          affiliateSlugs: { ...found.drop.affiliateSlugs },
        };

        if (f.cjUrl && /^https?:\/\//i.test(f.cjUrl.trim())) {
          const slug = `cj-${updated.id}`;
          upsertAffiliateOverride(slug, {
            url: f.cjUrl.trim(),
            partner: "CJdropshipping",
            label: `CJdropshipping — Drop #${updated.id}`,
            matchType: "direct_affiliate",
          });
          updated.affiliateSlugs.cj = slug;
        }
        if (f.aeUrl && /^https?:\/\//i.test(f.aeUrl.trim())) {
          const slug = `ae-${updated.id}`;
          upsertAffiliateOverride(slug, {
            url: f.aeUrl.trim(),
            partner: "AliExpress",
            label: `AliExpress — Drop #${updated.id}`,
            matchType: "similar_affiliate",
          });
          updated.affiliateSlugs.aliexpress = slug;
        }

        fs.writeFileSync(
          found.filePath,
          `${JSON.stringify(updated, null, 2)}\n`,
          "utf-8"
        );
        return NextResponse.json({
          ok: true,
          drop: updated,
          validation: validateDropRecord(updated),
        });
      }

      case "rerender_photo": {
        const found = findDropFileById(id);
        if (!found) {
          return NextResponse.json(
            { ok: false, error: `Drop #${id} not found.` },
            { status: 404 }
          );
        }

        const refPathUrl = found.drop.referenceImageUrl || found.drop.imageUrl;
        if (!refPathUrl || !refPathUrl.startsWith("/")) {
          return NextResponse.json(
            { ok: false, error: "No local real reference photo found to re-render." },
            { status: 400 }
          );
        }

        const diskPath = path.join(
          process.cwd(),
          "public",
          refPathUrl.replace(/^\/+/, "")
        );
        if (!fs.existsSync(diskPath)) {
          return NextResponse.json(
            { ok: false, error: `Reference image missing on disk: ${refPathUrl}` },
            { status: 400 }
          );
        }

        const ext = path.extname(diskPath).toLowerCase();
        const mimeType =
          ext === ".png"
            ? "image/png"
            : ext === ".webp"
            ? "image/webp"
            : "image/jpeg";
        const refBase64 = fs.readFileSync(diskPath).toString("base64");

        const rendered = await renderStudioPhotoWithNanoBanana({
          referenceBase64: refBase64,
          referenceMimeType: mimeType,
          mode: body.studioMode ?? "studio_hero",
          bundlePackSize: found.drop.specs.bundlePackSize,
          customRefinement: body.customRefinement,
        });

        const versionStamp = Date.now().toString().slice(-5);
        const heroImageUrl = saveImageBufferToPublic(
          rendered.buffer,
          `${found.drop.id}-${found.drop.slug}-studio-${versionStamp}`,
          rendered.mimeType
        );

        const updated = {
          ...found.drop,
          imageUrl: heroImageUrl,
          referenceImageUrl: refPathUrl,
          photoSource: "nano_banana_ref" as const,
        };
        fs.writeFileSync(
          found.filePath,
          `${JSON.stringify(updated, null, 2)}\n`,
          "utf-8"
        );

        return NextResponse.json({
          ok: true,
          drop: updated,
          validation: validateDropRecord(updated),
        });
      }

      default:
        return NextResponse.json(
          { ok: false, error: `Unknown admin action "${body.action}".` },
          { status: 400 }
        );
    }
  } catch (error) {
    console.error(`[Admin Action #${id}] Error:`, error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : "Action failed.",
      },
      { status: 400 }
    );
  }
}
