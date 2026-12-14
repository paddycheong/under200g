import { NextRequest, NextResponse } from "next/server";
import { isAuthorizedAdminRequest } from "@/lib/admin-guard";
import { getAdminDropsOverview } from "@/lib/admin-drops";
import { isGeminiConfigured } from "@/lib/ai-sourcing";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!isAuthorizedAdminRequest(request)) {
    return NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 });
  }

  const overview = getAdminDropsOverview();
  return NextResponse.json({
    ok: true,
    ...overview,
    configStatus: {
      geminiConfigured: isGeminiConfigured(),
      cjConfigured: Boolean(
        process.env.CJ_API_KEY?.trim() || process.env.CJ_ACCESS_TOKEN?.trim()
      ),
      beehiivConfigured: Boolean(
        process.env.BEEHIIV_API_KEY?.trim() &&
          process.env.BEEHIIV_PUBLICATION_ID?.trim()
      ),
    },
  });
}
